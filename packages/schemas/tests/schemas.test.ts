import { describe, expect, it } from "vitest";
import {
  CapabilityMatchResultSchema,
  EnterpriseSystemManifestSchema,
  HandoffPayloadSchema,
  IdeaIntakeRequestSchema,
  StructuredRequirementSpecSchema,
  TriageRecordSchema,
} from "../src/index.js";

const VALID_UUID_1 = "11111111-1111-4111-8111-111111111111";
const VALID_UUID_2 = "22222222-2222-4222-8222-222222222222";
const VALID_UUID_3 = "33333333-3333-4333-8333-333333333333";

describe("@atlas/schemas", () => {
  describe("IdeaIntakeRequestSchema", () => {
    const validIntake = {
      intake_id: VALID_UUID_1,
      submitter: {
        email: "analyst@atlas.enterprise",
        name: "Alex Rivera",
        role: "Risk Analyst",
      },
      business_unit: "Risk",
      raw_description:
        "Automate daily VaR reconciliation across equity desks with exception alerts.",
    } as const;

    it("parses a valid intake request and applies default urgency", () => {
      const parsed = IdeaIntakeRequestSchema.parse(validIntake);
      expect(parsed.intake_id).toBe(VALID_UUID_1);
      expect(parsed.urgency).toBe("Medium");
    });

    it("rejects malformed intake payloads", () => {
      const badUuid = IdeaIntakeRequestSchema.safeParse({
        ...validIntake,
        intake_id: "not-a-uuid",
      });
      expect(badUuid.success).toBe(false);

      const shortDesc = IdeaIntakeRequestSchema.safeParse({
        ...validIntake,
        raw_description: "Too short",
      });
      expect(shortDesc.success).toBe(false);

      const badUnit = IdeaIntakeRequestSchema.safeParse({
        ...validIntake,
        business_unit: "Marketing",
      });
      expect(badUnit.success).toBe(false);

      const badEmail = IdeaIntakeRequestSchema.safeParse({
        ...validIntake,
        submitter: { ...validIntake.submitter, email: "invalid-email" },
      });
      expect(badEmail.success).toBe(false);
    });
  });

  describe("StructuredRequirementSpecSchema", () => {
    const validSpec = {
      spec_id: VALID_UUID_2,
      intake_id: VALID_UUID_1,
      title: "Automated Daily VaR Reconciliation",
      domain: "Market Risk",
      actors: [
        {
          role: "Risk Analyst",
          permissions: ["read:positions", "approve:exceptions"],
        },
      ],
      functional_requirements: [
        {
          id: "FR-001",
          description: "Compare desk VaR totals against golden source.",
          input_data: { desk_id: "string", valuation_date: "date" },
          output_data: { variance_bps: "number", breach_flag: "boolean" },
        },
      ],
      acceptance_criteria: [
        {
          scenario_id: "AC-001",
          title: "Flag VaR variance above threshold",
          given: ["Desk EOD positions are loaded"],
          when: ["Reconciliation job compares desk VaR to golden source"],
          then: ["An exception record is created when variance exceeds 5 bps"],
        },
      ],
      non_functional_requirements: {
        latency_sla_ms: 500,
        security_classification: "Confidential",
        availability_target: 99.95,
      },
      completeness_score: 0.92,
    } as const;

    it("parses a valid structured requirement spec", () => {
      const parsed = StructuredRequirementSpecSchema.parse(validSpec);
      expect(parsed.spec_id).toBe(VALID_UUID_2);
      expect(parsed.acceptance_criteria).toHaveLength(1);
    });

    it("rejects missing or incomplete Gherkin acceptance_criteria blocks", () => {
      const { acceptance_criteria: _omitted, ...withoutCriteria } = validSpec;
      const missingBlock =
        StructuredRequirementSpecSchema.safeParse(withoutCriteria);
      expect(missingBlock.success).toBe(false);

      const missingThen = StructuredRequirementSpecSchema.safeParse({
        ...validSpec,
        acceptance_criteria: [
          {
            scenario_id: "AC-001",
            title: "Incomplete Gherkin",
            given: ["Precondition"],
            when: ["Trigger"],
          },
        ],
      });
      expect(missingThen.success).toBe(false);
    });

    it("rejects out-of-range scores and NFR bounds", () => {
      const badScore = StructuredRequirementSpecSchema.safeParse({
        ...validSpec,
        completeness_score: 1.5,
      });
      expect(badScore.success).toBe(false);

      const badAvailability = StructuredRequirementSpecSchema.safeParse({
        ...validSpec,
        non_functional_requirements: {
          ...validSpec.non_functional_requirements,
          availability_target: 85.0,
        },
      });
      expect(badAvailability.success).toBe(false);
    });
  });

  describe("EnterpriseSystemManifestSchema", () => {
    const validManifest = {
      system_id: "sys-var-core",
      name: "Core VaR Engine",
      tier: 1,
      system_type: "web_service",
      owner: {
        team: "Market Risk Engineering",
        tech_lead_email: "lead@atlas.enterprise",
      },
      runtime_stack: {
        primary_language: "TypeScript",
        frameworks: ["Fastify"],
        database_engine: "PostgreSQL",
      },
      capabilities: [
        {
          capability_id: "cap-var-calc",
          domain_tag: "market-risk",
          description: "Computes historical and Monte Carlo VaR.",
          semantic_keywords: ["var", "risk", "reconciliation"],
        },
      ],
      data_contracts: [
        {
          contract_type: "OpenAPI",
          definition_location: "specs/openapi.yaml",
          entities_handled: ["Position", "RiskMetric"],
        },
      ],
      location: {
        repository_type: "github",
        uri: "https://github.com/atlas-enterprise/var-core",
        default_branch: "main",
      },
    } as const;

    it("parses valid manifests across tiers 1-4", () => {
      for (const tier of [1, 2, 3, 4] as const) {
        const parsed = EnterpriseSystemManifestSchema.parse({
          ...validManifest,
          tier,
        });
        expect(parsed.tier).toBe(tier);
      }
    });

    it("rejects invalid system tiers and system types", () => {
      for (const invalidTier of [0, 5, 1.5, "1"]) {
        const result = EnterpriseSystemManifestSchema.safeParse({
          ...validManifest,
          tier: invalidTier,
        });
        expect(result.success).toBe(false);
      }

      const badType = EnterpriseSystemManifestSchema.safeParse({
        ...validManifest,
        system_type: "mainframe_batch",
      });
      expect(badType.success).toBe(false);
    });
  });

  describe("CapabilityMatchResultSchema", () => {
    const validMatch = {
      match_id: VALID_UUID_3,
      spec_id: VALID_UUID_2,
      suggested_action: "EXTEND",
      confidence_score: 0.88,
      impacted_systems: [
        {
          system_id: "sys-var-core",
          relevance_score: 0.91,
          matched_capabilities: ["cap-var-calc"],
          modification_scope: "API_ENDPOINT",
          risk_level: "MEDIUM",
        },
      ],
      rationale: "Existing Core VaR Engine already exposes position feeds.",
    } as const;

    it("parses a valid capability match result", () => {
      const parsed = CapabilityMatchResultSchema.parse(validMatch);
      expect(parsed.suggested_action).toBe("EXTEND");
      expect(parsed.impacted_systems[0]?.risk_level).toBe("MEDIUM");
    });

    it("rejects invalid suggested actions and out-of-bounds scores", () => {
      const badAction = CapabilityMatchResultSchema.safeParse({
        ...validMatch,
        suggested_action: "REWRITE",
      });
      expect(badAction.success).toBe(false);

      const badConfidence = CapabilityMatchResultSchema.safeParse({
        ...validMatch,
        confidence_score: -0.1,
      });
      expect(badConfidence.success).toBe(false);
    });
  });

  describe("TriageRecordSchema and HandoffPayloadSchema", () => {
    const validTriage = {
      triage_id: VALID_UUID_1,
      spec_id: VALID_UUID_2,
      status: "APPROVED",
      assigned_po: "po@atlas.enterprise",
      action_confirmed: "HYBRID_INTEGRATION",
      comments: [
        {
          comment_id: "c-1",
          author: "po@atlas.enterprise",
          timestamp: "2026-12-04T08:00:00Z",
          path: "/acceptance_criteria/0",
          text: "Approved with 5 bps threshold.",
        },
      ],
    } as const;

    const validHandoff = {
      handoff_id: VALID_UUID_3,
      target_repository: {
        owner: "atlas-enterprise",
        repo_name: "var-core",
        provider: "github",
      },
      issue_title: "[Atlas] Automated Daily VaR Reconciliation",
      issue_body: "## Spec\nAutomated VaR reconciliation.",
      structured_labels: ["atlas:handoff", "domain:market-risk"],
      agent_context: {
        spec_id: VALID_UUID_2,
        action: "HYBRID_INTEGRATION",
        acceptance_criteria: [{ scenario_id: "AC-001" }],
        file_context_hints: ["src/reconciliation/var.ts"],
      },
    } as const;

    it("parses valid triage record and handoff payload with defaults", () => {
      const triage = TriageRecordSchema.parse(validTriage);
      expect(triage.overridden_by_user).toBe(false);

      const handoff = HandoffPayloadSchema.parse(validHandoff);
      expect(handoff.target_branch).toBe("main");
    });

    it("rejects invalid triage status, timestamps, and handoff providers", () => {
      const badStatus = TriageRecordSchema.safeParse({
        ...validTriage,
        status: "UNKNOWN_STATE",
      });
      expect(badStatus.success).toBe(false);

      const badTimestamp = TriageRecordSchema.safeParse({
        ...validTriage,
        comments: [
          {
            ...validTriage.comments[0],
            timestamp: "not-iso-8601",
          },
        ],
      });
      expect(badTimestamp.success).toBe(false);

      const badProvider = HandoffPayloadSchema.safeParse({
        ...validHandoff,
        target_repository: {
          ...validHandoff.target_repository,
          provider: "gitlab",
        },
      });
      expect(badProvider.success).toBe(false);
    });
  });
});
