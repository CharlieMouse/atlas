import { randomUUID } from "node:crypto";
import {
  IdeaIntakeRequestSchema,
  StructuredRequirementSpecSchema,
  type IdeaIntakeRequest,
  type NonFunctionalRequirements,
  type StructuredRequirementSpec,
  type TaxonomyConfiguration,
} from "@atlas/schemas";
import {
  COMPLETENESS_THRESHOLD,
  evaluateCompleteness,
  type CompletenessEvaluation,
  type DraftRequirementInput,
} from "./evaluator.js";

export const MAX_INTERROGATION_TURNS = 5;

export type InterrogationState =
  | "INITIAL"
  | "IN_INTERROGATION"
  | "EVALUATING_COMPLETENESS"
  | "NEEDS_CLARIFICATION"
  | "SPEC_READY"
  | "ESCALATED_HUMAN_TRIAGE";

export interface InterrogationSession {
  sessionId: string;
  intake: IdeaIntakeRequest;
  taxonomy?: TaxonomyConfiguration;
  state: InterrogationState;
  turnCount: number;
  draftSpec: DraftRequirementInput;
  lastEvaluation?: CompletenessEvaluation;
  probingQuestions: string[];
  flags: string[];
  compiledSpec?: StructuredRequirementSpec;
}

/**
 * Creates a new interrogation session in the INITIAL state from a validated intake request.
 */
export function createInterrogationSession(
  intake: IdeaIntakeRequest,
  taxonomy?: TaxonomyConfiguration,
): InterrogationSession {
  const validatedIntake = IdeaIntakeRequestSchema.parse(intake);
  return {
    sessionId: randomUUID(),
    intake: validatedIntake,
    taxonomy,
    state: "INITIAL",
    turnCount: 0,
    draftSpec: {
      spec_id: randomUUID(),
      domain: validatedIntake.business_unit,
    },
    probingQuestions: [],
    flags: [],
  };
}

/**
 * Transitions a session from INITIAL to IN_INTERROGATION after context grounding.
 */
export function startInterrogation(
  session: InterrogationSession,
): InterrogationSession {
  if (session.state !== "INITIAL") {
    throw new Error(
      `Cannot start interrogation from state '${session.state}'; expected 'INITIAL'.`,
    );
  }

  return {
    ...session,
    state: "IN_INTERROGATION",
  };
}

function pickHighestPriorityDimension(
  evaluation: CompletenessEvaluation,
): keyof CompletenessEvaluation["dimensions"] | null {
  const priorityOrder: Array<keyof CompletenessEvaluation["dimensions"]> = [
    "data_ingress_egress",
    "deterministic_edge_cases",
    "acceptance_criteria",
    "actor_role_model",
    "nfr_bounds",
  ];

  let best: keyof CompletenessEvaluation["dimensions"] | null = null;
  let bestGap = 0;

  for (const dim of priorityOrder) {
    const info = evaluation.dimensions[dim];
    const gap = info.weight * (1 - info.score);
    if (!info.passed && gap > bestGap) {
      bestGap = gap;
      best = dim;
    }
  }

  return best;
}

function buildProbingQuestions(
  evaluation: CompletenessEvaluation,
  taxonomy?: TaxonomyConfiguration,
): string[] {
  const topDim = pickHighestPriorityDimension(evaluation);
  const sampleAsset = taxonomy?.technology_assets[0]?.name ?? "an existing core service";
  const sampleProcess = taxonomy?.processes[0]?.name ?? "the target business workflow";

  switch (topDim) {
    case "data_ingress_egress":
      return [
        `Does this requirement map to an existing system or process such as '${sampleAsset}' (${sampleProcess})?`,
        "What specific typed input fields and output fields must this capability accept and return?",
      ];
    case "deterministic_edge_cases":
      return [
        `When '${sampleAsset}' or a downstream dependency times out or returns a 4xx/5xx error, should the workflow fail closed or fall back?`,
        "What explicit retry or boundary-error handling should apply on invalid inputs?",
      ];
    case "acceptance_criteria":
      return [
        `Can you provide 2 concrete Given/When/Then scenarios for '${sampleProcess}'—one nominal path and one failure/boundary path?`,
      ];
    case "actor_role_model":
      return [
        "Which specific user roles (e.g., Risk Analyst, Operations Lead, Trader) will interact with this feature, and what permissions does each role require?",
      ];
    case "nfr_bounds":
      return [
        "What quantitative latency SLA (in ms), availability target (90.0–99.999%), and InfoSec classification (Public, Internal, Confidential, or Restricted) apply?",
      ];
    default:
      return evaluation.missingElements.slice(0, 2).map((el) => `Please clarify: ${el}.`);
  }
}

function mergeDraft(
  base: DraftRequirementInput,
  patch: DraftRequirementInput,
): DraftRequirementInput {
  return {
    ...base,
    ...patch,
    non_functional_requirements:
      base.non_functional_requirements || patch.non_functional_requirements
        ? {
            ...base.non_functional_requirements,
            ...patch.non_functional_requirements,
          }
        : undefined,
  };
}

function compileSpec(
  intake: IdeaIntakeRequest,
  draft: DraftRequirementInput,
  score: number,
): StructuredRequirementSpec {
  const nfr = draft.non_functional_requirements as NonFunctionalRequirements;
  return StructuredRequirementSpecSchema.parse({
    spec_id: draft.spec_id ?? randomUUID(),
    intake_id: intake.intake_id,
    title: (draft.title ?? intake.raw_description).slice(0, 120),
    domain: draft.domain ?? intake.business_unit,
    actors: draft.actors ?? [],
    functional_requirements: draft.functional_requirements ?? [],
    acceptance_criteria: draft.acceptance_criteria ?? [],
    non_functional_requirements: nfr,
    completeness_score: score,
  });
}

/**
 * Enforces the Subsystem A invariant that SPEC_READY cannot be reached
 * unless the completeness score meets or exceeds 0.85.
 */
export function transitionToSpecReady(
  session: InterrogationSession,
): InterrogationSession {
  const score = session.lastEvaluation?.score ?? 0;
  if (score < COMPLETENESS_THRESHOLD) {
    throw new Error(
      `Invariant violation: cannot transition to SPEC_READY with completeness score ${score} (< ${COMPLETENESS_THRESHOLD}).`,
    );
  }

  const compiledSpec = compileSpec(session.intake, session.draftSpec, score);
  return {
    ...session,
    state: "SPEC_READY",
    probingQuestions: [],
    compiledSpec,
  };
}

/**
 * Processes an interrogation turn: updates the draft spec, runs the deterministic
 * 5-dimension evaluator in EVALUATING_COMPLETENESS, and transitions to SPEC_READY,
 * NEEDS_CLARIFICATION, or ESCALATED_HUMAN_TRIAGE.
 */
export function submitInterrogationTurn(
  session: InterrogationSession,
  draftPatch: DraftRequirementInput,
): InterrogationSession {
  if (
    session.state !== "IN_INTERROGATION" &&
    session.state !== "NEEDS_CLARIFICATION"
  ) {
    throw new Error(
      `Cannot submit turn from locked or invalid state '${session.state}'.`,
    );
  }

  const nextTurnCount = session.turnCount + 1;
  const updatedDraft = mergeDraft(session.draftSpec, draftPatch);

  // Enter EVALUATING_COMPLETENESS
  const evaluatingSession: InterrogationSession = {
    ...session,
    state: "EVALUATING_COMPLETENESS",
    turnCount: nextTurnCount,
    draftSpec: updatedDraft,
  };

  const evaluation = evaluateCompleteness(updatedDraft);
  const evaluatedSession: InterrogationSession = {
    ...evaluatingSession,
    lastEvaluation: evaluation,
  };

  if (evaluation.score >= COMPLETENESS_THRESHOLD) {
    return transitionToSpecReady(evaluatedSession);
  }

  if (nextTurnCount < MAX_INTERROGATION_TURNS) {
    return {
      ...evaluatedSession,
      state: "NEEDS_CLARIFICATION",
      probingQuestions: buildProbingQuestions(evaluation, session.taxonomy),
    };
  }

  const flags = evaluatedSession.flags.includes("AMBIGUOUS_REQUIREMENT")
    ? evaluatedSession.flags
    : [...evaluatedSession.flags, "AMBIGUOUS_REQUIREMENT"];

  return {
    ...evaluatedSession,
    state: "ESCALATED_HUMAN_TRIAGE",
    probingQuestions: [],
    flags,
  };
}
