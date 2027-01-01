import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import cors from "@fastify/cors";
import Fastify, { type FastifyInstance } from "fastify";
import {
  IdeaIntakeRequestSchema,
  StructuredRequirementSpecSchema,
  TaxonomyConfigurationSchema,
  type SuggestedAction,
  type TaxonomyConfiguration,
  type TriageRecord,
} from "@atlas/schemas";
import type { DraftRequirementInput } from "./evaluator.js";
import { evaluateCapabilityMatch } from "./matching-engine.js";
import {
  createInterrogationSession,
  startInterrogation,
  submitInterrogationTurn,
  type InterrogationSession,
} from "./session-machine.js";
import {
  addTriageComment,
  countOpenComments,
  createTriageRecord,
  resolveTriageComment,
  updateTriageRecord,
  type TriageWorkflowState,
} from "./triage-engine.js";

export interface HistoryMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

interface SessionRecord {
  session: InterrogationSession;
  history: HistoryMessage[];
}

interface TurnRequestBody {
  response: string;
  draft_patch?: DraftRequirementInput;
}

function parseTurnRequest(body: unknown): TurnRequestBody | null {
  if (typeof body !== "object" || body === null) return null;
  const candidate = body as Record<string, unknown>;
  if (
    typeof candidate.response !== "string" ||
    candidate.response.trim().length === 0
  ) {
    return null;
  }
  const draftPatch =
    typeof candidate.draft_patch === "object" && candidate.draft_patch !== null
      ? (candidate.draft_patch as DraftRequirementInput)
      : undefined;
  return { response: candidate.response, draft_patch: draftPatch };
}

function loadTaxonomySeed(): TaxonomyConfiguration {
  const here = dirname(fileURLToPath(import.meta.url));
  const seedPath = resolve(
    here,
    "../../../packages/schemas/seeds/investments-taxonomy.json",
  );
  const raw = JSON.parse(readFileSync(seedPath, "utf-8"));
  return TaxonomyConfigurationSchema.parse(raw);
}

/**
 * Deterministically extracts structured requirement signals from a natural-language
 * turn response so conversational replies incrementally populate rubric dimensions.
 */
function parseConversationalPatch(
  response: string,
  existing: DraftRequirementInput,
): DraftRequirementInput {
  const patch: DraftRequirementInput = {};

  const actorMatch = response.match(
    /\b(actors?|roles?)\s*:\s*([^\n.;]+)/i,
  );
  if (actorMatch) {
    const roles = actorMatch[2]
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
    if (roles.length > 0) {
      patch.actors = roles.map((role) => ({
        role,
        permissions: ["read:domain", "execute:workflow"],
      }));
    }
  }

  const inputMatch = response.match(/\binputs?\s*:\s*([^\n.;]+)/i);
  const outputMatch = response.match(/\boutputs?\s*:\s*([^\n.;]+)/i);
  if (inputMatch || outputMatch) {
    const existingReq = existing.functional_requirements?.[0];
    patch.functional_requirements = [
      {
        id: existingReq?.id ?? "FR-001",
        description: existingReq?.description ?? response.slice(0, 160),
        input_data: inputMatch
          ? { fields: inputMatch[1].trim() }
          : existingReq?.input_data ?? {},
        output_data: outputMatch
          ? { fields: outputMatch[1].trim() }
          : existingReq?.output_data ?? {},
      },
    ];
  }

  if (/\b(timeout|4xx|5xx|fallback|retry|fail\s*closed|error)\b/i.test(response)) {
    patch.edge_cases = [
      ...(existing.edge_cases ?? []),
      {
        condition: "Boundary / timeout condition",
        handling: response.slice(0, 200),
      },
    ];
  }

  const gherkinMatches = [
    ...response.matchAll(
      /Given\s+(.+?)\s+When\s+(.+?)\s+Then\s+([^\n.]+)/gi,
    ),
  ];
  if (gherkinMatches.length > 0) {
    const existingCount = existing.acceptance_criteria?.length ?? 0;
    const parsedScenarios = gherkinMatches.map((m, idx) => ({
      scenario_id: `AC-${String(existingCount + idx + 1).padStart(3, "0")}`,
      title: `Scenario ${existingCount + idx + 1}`,
      given: [m[1].trim()],
      when: [m[2].trim()],
      then: [m[3].trim()],
    }));
    patch.acceptance_criteria = [
      ...(existing.acceptance_criteria ?? []),
      ...parsedScenarios,
    ];
  }

  const latencyMatch = response.match(/(\d+)\s*ms\b/i);
  const securityMatch = response.match(
    /\b(Public|Internal|Confidential|Restricted)\b/i,
  );
  const availMatch = response.match(/\b(9\d(?:\.\d{1,3})?)\s*%/);
  if (latencyMatch || securityMatch || availMatch) {
    patch.non_functional_requirements = {
      ...existing.non_functional_requirements,
      ...(latencyMatch ? { latency_sla_ms: Number(latencyMatch[1]) } : {}),
      ...(securityMatch
        ? {
            security_classification: (securityMatch[1][0].toUpperCase() +
              securityMatch[1].slice(1).toLowerCase()) as
              | "Public"
              | "Internal"
              | "Confidential"
              | "Restricted",
          }
        : {}),
      ...(availMatch ? { availability_target: Number(availMatch[1]) } : {}),
    };
  }

  return patch;
}

export async function buildServer(): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });
  await app.register(cors, { origin: true });

  const taxonomy = loadTaxonomySeed();
  const sessions = new Map<string, SessionRecord>();
  const triageRecords = new Map<string, TriageRecord>();

  app.get("/api/v1/taxonomy", async () => {
    return taxonomy;
  });

  app.post("/api/v1/intake/sessions", async (request, reply) => {
    const parsed = IdeaIntakeRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: "Invalid IdeaIntakeRequest payload",
        issues: parsed.error.issues,
      });
    }

    const initial = createInterrogationSession(parsed.data, taxonomy);
    const active = startInterrogation(initial);

    const sampleAsset =
      taxonomy.technology_assets[0]?.name ?? "an existing core system";
    const sampleProcess =
      taxonomy.processes[0]?.name ?? "your target workflow";
    const initialPrompt = `Grounded intake for ${parsed.data.business_unit}. Does this map to an existing asset like '${sampleAsset}' (${sampleProcess}), and what primary inputs and outputs should it handle?`;

    sessions.set(active.sessionId, {
      session: active,
      history: [
        {
          role: "user",
          content: parsed.data.raw_description,
          timestamp: new Date().toISOString(),
        },
        {
          role: "assistant",
          content: initialPrompt,
          timestamp: new Date().toISOString(),
        },
      ],
    });

    return reply.status(201).send({
      session_id: active.sessionId,
      state: active.state,
      initial_prompt: initialPrompt,
    });
  });

  app.post<{ Params: { id: string } }>(
    "/api/v1/intake/sessions/:id/turns",
    async (request, reply) => {
      const record = sessions.get(request.params.id);
      if (!record) {
        return reply.status(404).send({ error: "Session not found" });
      }

      const turnBody = parseTurnRequest(request.body);
      if (!turnBody) {
        return reply.status(400).send({
          error: "Invalid turn payload: 'response' must be a non-empty string",
        });
      }

      if (
        record.session.state === "SPEC_READY" ||
        record.session.state === "ESCALATED_HUMAN_TRIAGE"
      ) {
        return reply.status(409).send({
          error: `Session is locked in terminal state '${record.session.state}'`,
        });
      }

      const textPatch = parseConversationalPatch(
        turnBody.response,
        record.session.draftSpec,
      );
      const mergedPatch: DraftRequirementInput = {
        ...textPatch,
        ...turnBody.draft_patch,
      };

      const updated = submitInterrogationTurn(record.session, mergedPatch);
      const now = new Date().toISOString();

      const assistantReply =
        updated.state === "SPEC_READY"
          ? `Specification is complete (score ${(updated.lastEvaluation?.score ?? 1).toFixed(2)}) and ready for capability matching.`
          : updated.state === "ESCALATED_HUMAN_TRIAGE"
            ? `Session escalated to human triage (AMBIGUOUS_REQUIREMENT) after ${updated.turnCount} turns.`
            : updated.probingQuestions.join(" ");

      record.session = updated;
      record.history.push(
        { role: "user", content: turnBody.response, timestamp: now },
        { role: "assistant", content: assistantReply, timestamp: now },
      );

      return reply.status(200).send({
        state: updated.state,
        turn_count: updated.turnCount,
        score: updated.lastEvaluation?.score ?? 0,
        dimension_scores: updated.lastEvaluation?.dimensions ?? {},
        missing_elements: updated.lastEvaluation?.missingElements ?? [],
        probing_questions: updated.probingQuestions,
        assistant_message: assistantReply,
      });
    },
  );

  app.get<{ Params: { id: string } }>(
    "/api/v1/intake/sessions/:id",
    async (request, reply) => {
      const record = sessions.get(request.params.id);
      if (!record) {
        return reply.status(404).send({ error: "Session not found" });
      }

      return reply.status(200).send({
        session_id: record.session.sessionId,
        state: record.session.state,
        turn_count: record.session.turnCount,
        history: record.history,
        evaluation: record.session.lastEvaluation ?? null,
        flags: record.session.flags,
        structured_spec:
          record.session.state === "SPEC_READY"
            ? record.session.compiledSpec ?? null
            : null,
      });
    },
  );

  app.post("/api/v1/matching/evaluate", async (request, reply) => {
    const body = request.body as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return reply.status(400).send({ error: "Request body is required" });
    }

    if (typeof body.session_id === "string") {
      const record = sessions.get(body.session_id);
      if (!record) {
        return reply.status(404).send({ error: "Session not found" });
      }
      if (
        record.session.state !== "SPEC_READY" ||
        !record.session.compiledSpec
      ) {
        return reply.status(409).send({
          error: `Session '${body.session_id}' is in state '${record.session.state}'; expected 'SPEC_READY'.`,
        });
      }
      const match = evaluateCapabilityMatch(
        record.session.compiledSpec,
        taxonomy,
      );
      return reply.status(200).send(match);
    }

    const parsedSpec = StructuredRequirementSpecSchema.safeParse(body);
    if (!parsedSpec.success) {
      return reply.status(400).send({
        error: "Invalid StructuredRequirementSpec or session_id payload",
        issues: parsedSpec.error.issues,
      });
    }

    const match = evaluateCapabilityMatch(parsedSpec.data, taxonomy);
    return reply.status(200).send(match);
  });

  app.post("/api/v1/triage/records", async (request, reply) => {
    const body = (request.body ?? {}) as Record<string, unknown>;
    let specId = typeof body.spec_id === "string" ? body.spec_id : undefined;
    let assignedPo =
      typeof body.assigned_po === "string"
        ? body.assigned_po
        : "po@atlas.enterprise";
    let actionConfirmed = body.action_confirmed as SuggestedAction | undefined;

    if (typeof body.session_id === "string") {
      const record = sessions.get(body.session_id);
      if (!record) {
        return reply.status(404).send({ error: "Session not found" });
      }
      if (
        record.session.state !== "SPEC_READY" ||
        !record.session.compiledSpec
      ) {
        return reply.status(409).send({
          error: `Session '${body.session_id}' is not in SPEC_READY state`,
        });
      }
      specId = record.session.compiledSpec.spec_id;
      if (!actionConfirmed) {
        const match = evaluateCapabilityMatch(
          record.session.compiledSpec,
          taxonomy,
        );
        actionConfirmed = match.suggested_action;
      }
    }

    if (!specId || !actionConfirmed) {
      return reply.status(400).send({
        error: "Provide session_id or (spec_id and action_confirmed)",
      });
    }

    const triage = createTriageRecord({
      spec_id: specId,
      assigned_po: assignedPo,
      action_confirmed: actionConfirmed,
      initial_status: "IN_REVIEW",
    });
    triageRecords.set(triage.triage_id, triage);

    return reply.status(201).send({
      ...triage,
      open_comments_count: countOpenComments(triage),
    });
  });

  app.get<{ Params: { id: string } }>(
    "/api/v1/triage/records/:id",
    async (request, reply) => {
      const triage = triageRecords.get(request.params.id);
      if (!triage) {
        return reply.status(404).send({ error: "Triage record not found" });
      }
      return reply.status(200).send({
        ...triage,
        open_comments_count: countOpenComments(triage),
      });
    },
  );

  app.post<{ Params: { id: string } }>(
    "/api/v1/triage/records/:id/comments",
    async (request, reply) => {
      const triage = triageRecords.get(request.params.id);
      if (!triage) {
        return reply.status(404).send({ error: "Triage record not found" });
      }

      const body = (request.body ?? {}) as Record<string, unknown>;
      if (
        typeof body.author !== "string" ||
        typeof body.path !== "string" ||
        typeof body.text !== "string" ||
        !body.text.trim()
      ) {
        return reply.status(400).send({
          error: "Comment requires non-empty author, path, and text",
        });
      }

      const updated = addTriageComment(triage, {
        author: body.author,
        path: body.path,
        text: body.text,
      });
      triageRecords.set(updated.triage_id, updated);

      return reply.status(201).send({
        ...updated,
        open_comments_count: countOpenComments(updated),
      });
    },
  );

  app.patch<{ Params: { id: string; comment_id: string } }>(
    "/api/v1/triage/records/:id/comments/:comment_id/resolve",
    async (request, reply) => {
      const triage = triageRecords.get(request.params.id);
      if (!triage) {
        return reply.status(404).send({ error: "Triage record not found" });
      }

      try {
        const updated = resolveTriageComment(triage, request.params.comment_id);
        triageRecords.set(updated.triage_id, updated);
        return reply.status(200).send({
          ...updated,
          open_comments_count: countOpenComments(updated),
        });
      } catch (err) {
        return reply.status(404).send({
          error: err instanceof Error ? err.message : "Comment not found",
        });
      }
    },
  );

  app.patch<{ Params: { id: string } }>(
    "/api/v1/triage/records/:id",
    async (request, reply) => {
      const triage = triageRecords.get(request.params.id);
      if (!triage) {
        return reply.status(404).send({ error: "Triage record not found" });
      }

      const body = (request.body ?? {}) as Record<string, unknown>;
      try {
        const updated = updateTriageRecord(triage, {
          action_confirmed: body.action_confirmed as
            | SuggestedAction
            | undefined,
          assigned_po:
            typeof body.assigned_po === "string" ? body.assigned_po : undefined,
          status: body.status as TriageWorkflowState | undefined,
        });
        triageRecords.set(updated.triage_id, updated);
        return reply.status(200).send({
          ...updated,
          open_comments_count: countOpenComments(updated),
        });
      } catch (err) {
        return reply.status(409).send({
          error: err instanceof Error ? err.message : "Triage update failed",
        });
      }
    },
  );

  return app;
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const port = Number(process.env.PORT ?? 3001);
  const host = process.env.HOST ?? "0.0.0.0";
  const server = await buildServer();
  await server.listen({ port, host });
  console.log(`Atlas Intake Engine listening on http://localhost:${port}`);
}
