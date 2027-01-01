import { describe, expect, it } from "vitest";
import type {
  StructuredRequirementSpec,
  TaxonomyConfiguration,
} from "@atlas/schemas";
import { evaluateCapabilityMatch } from "../src/index.js";
import { buildServer } from "../src/server.js";

const MATCHING_TAXONOMY: TaxonomyConfiguration = {
  version: "1.0.0",
  lines_of_business: [
    { lob_id: "lob-investments", name: "Investments", code: "INV" },
  ],
  departments: [
    {
      department_id: "dept-trading",
      lob_id: "lob-investments",
      name: "Trading & Execution",
      cost_center: "CC-4200",
      parent_department_id: null,
    },
    {
      department_id: "dept-ops",
      lob_id: "lob-investments",
      name: "Investment Operations",
      cost_center: "CC-4300",
      parent_department_id: null,
    },
  ],
  teams: [
    {
      team_id: "team-exec",
      department_id: "dept-trading",
      name: "Equity Trading Desk",
      lead_email: "lead@atlas.enterprise",
    },
    {
      team_id: "team-collateral",
      department_id: "dept-ops",
      name: "Collateral & Clearing Operations",
      lead_email: "ops@atlas.enterprise",
    },
  ],
  processes: [
    {
      process_id: "proc-order-exec",
      name: "Trade Order Execution & Routing",
      description:
        "Institutional trade order execution, smart routing, and fill allocation.",
      criticality: "TIER_1",
      owning_team_ids: ["team-exec"],
      department_ids: ["dept-trading"],
      primary_capability_id: "cap-order-exec",
      assisted_by_system_ids: ["sys-execution-gateway"],
      process_owner_email: "lead@atlas.enterprise",
      change_authority_email: "lead@atlas.enterprise",
      tags: {},
    },
    {
      process_id: "proc-collateral-variance",
      name: "Collateral Variance & Haircut Calculation",
      description:
        "Daily collateral variance calculation and haircut reconciliation.",
      criticality: "TIER_2",
      owning_team_ids: ["team-collateral"],
      department_ids: ["dept-ops"],
      primary_capability_id: "cap-collateral-variance",
      assisted_by_system_ids: ["sys-collateral-calc-sheet"],
      process_owner_email: "ops@atlas.enterprise",
      change_authority_email: "ops@atlas.enterprise",
      tags: {},
    },
  ],
  capabilities: [
    {
      capability_id: "cap-order-exec",
      name: "Trade Order Execution",
      domain_tag: "order-execution",
      process_ids: ["proc-order-exec"],
      supporting_system_ids: ["sys-execution-gateway"],
    },
    {
      capability_id: "cap-collateral-variance",
      name: "Collateral Variance Calculation",
      domain_tag: "collateral-variance",
      process_ids: ["proc-collateral-variance"],
      supporting_system_ids: ["sys-collateral-calc-sheet"],
    },
  ],
  technology_assets: [
    {
      asset_id: "sys-execution-gateway",
      name: "Execution Gateway",
      description:
        "Low-latency trade order execution gateway handling FIX order routing and fills.",
      asset_type: "api_gateway",
      owner_team_id: "team-exec",
      lead_email: "lead@atlas.enterprise",
      governance_tier: "TIER_1",
      runtime_stack: { primary_language: "TypeScript", frameworks: ["Fastify"] },
      location: {
        repository_type: "github",
        uri: "https://github.com/atlas/execution-gateway",
        default_branch: "main",
      },
      business_criticality: "MISSION_CRITICAL",
      data_sensitivity: "CONFIDENTIAL",
      supported_process_ids: ["proc-order-exec"],
      supported_team_ids: ["team-exec"],
      tags: { fixProtocol: "5.0" },
    },
    {
      asset_id: "sys-collateral-calc-sheet",
      name: "Collateral Variance Calculation Workbook",
      description:
        "Operational Excel VBA workbook for collateral variance calculation and haircut overrides.",
      asset_type: "excel_model",
      owner_team_id: "team-collateral",
      lead_email: "ops@atlas.enterprise",
      governance_tier: "TIER_2",
      runtime_stack: { primary_language: "VBA", frameworks: ["Excel 365"] },
      location: {
        repository_type: "network_share",
        uri: "\\\\atlas-fs01\\collateral\\variance_calc.xlsm",
      },
      business_criticality: "OPERATIONAL",
      data_sensitivity: "CONFIDENTIAL",
      supported_process_ids: ["proc-collateral-variance"],
      supported_team_ids: ["team-collateral"],
      tags: { hasVbaPassword: true },
    },
  ],
  role_assignments: [],
};

function makeSpec(
  overrides: Partial<StructuredRequirementSpec>,
): StructuredRequirementSpec {
  return {
    spec_id: "22222222-2222-4222-8222-222222222222",
    intake_id: "11111111-1111-4111-8111-111111111111",
    title: "Default Spec",
    domain: "Trading",
    actors: [{ role: "Trader", permissions: ["execute:order"] }],
    functional_requirements: [
      {
        id: "FR-001",
        description: "Default description",
        input_data: { id: "string" },
        output_data: { status: "string" },
      },
    ],
    acceptance_criteria: [
      {
        scenario_id: "AC-001",
        title: "Nominal",
        given: ["Precondition"],
        when: ["Action"],
        then: ["Outcome"],
      },
      {
        scenario_id: "AC-002",
        title: "Timeout",
        given: ["Gateway timeout"],
        when: ["Action"],
        then: ["504 error"],
      },
    ],
    non_functional_requirements: {
      latency_sla_ms: 50,
      security_classification: "Confidential",
      availability_target: 99.95,
    },
    completeness_score: 0.95,
    ...overrides,
  };
}

describe("@atlas/intake-engine capability matcher", () => {
  it("recommends EXTEND targeting sys-execution-gateway for trade order execution", () => {
    const spec = makeSpec({
      title: "Trade Order Execution Routing Enhancement",
      domain: "order-execution",
      functional_requirements: [
        {
          id: "FR-001",
          description:
            "Route institutional trade order execution via FIX execution gateway and record fills.",
          input_data: { order_id: "string", ticker: "string" },
          output_data: { execution_id: "string", fill_status: "string" },
        },
      ],
    });

    const result = evaluateCapabilityMatch(spec, MATCHING_TAXONOMY);
    expect(result.suggested_action).toBe("EXTEND");
    expect(result.confidence_score).toBeGreaterThanOrEqual(0.75);
    expect(result.impacted_systems[0]?.system_id).toBe("sys-execution-gateway");
  });

  it("recommends HYBRID_INTEGRATION targeting sys-collateral-calc-sheet for collateral variance", () => {
    const spec = makeSpec({
      title: "Collateral Variance Calculation Automation",
      domain: "collateral-variance",
      functional_requirements: [
        {
          id: "FR-001",
          description:
            "Perform collateral variance calculation and haircut overrides across counterparty portfolios.",
          input_data: { portfolio_id: "string", haircut_pct: "number" },
          output_data: { collateral_variance: "number" },
        },
      ],
    });

    const result = evaluateCapabilityMatch(spec, MATCHING_TAXONOMY);
    expect(result.suggested_action).toBe("HYBRID_INTEGRATION");
    expect(result.confidence_score).toBeGreaterThanOrEqual(0.75);
    expect(result.impacted_systems[0]?.system_id).toBe(
      "sys-collateral-calc-sheet",
    );
  });

  it("recommends GREENFIELD with low confidence for novel cryptocurrency staking", () => {
    const spec = makeSpec({
      title: "Ethereum Validator Staking & Slashing Monitor",
      domain: "Digital Assets",
      functional_requirements: [
        {
          id: "FR-001",
          description:
            "Delegate cryptocurrency staking rewards across proof-of-stake blockchain validator nodes.",
          input_data: { validator_pubkey: "string", stake_eth: "number" },
          output_data: { epoch_yield: "number", slashing_risk: "boolean" },
        },
      ],
    });

    const result = evaluateCapabilityMatch(spec, MATCHING_TAXONOMY);
    expect(result.suggested_action).toBe("GREENFIELD");
    expect(result.confidence_score).toBeLessThan(0.4);
  });

  it("evaluates capability match via POST /api/v1/matching/evaluate", async () => {
    const app = await buildServer();
    const spec = makeSpec({
      title: "Intraday Margin Call & Collateral Settlement",
      domain: "collateral-management",
      functional_requirements: [
        {
          id: "FR-001",
          description:
            "Calculate intraday margin call and bilateral collateral settlement.",
          input_data: { counterparty_id: "string" },
          output_data: { margin_call_usd: "number" },
        },
      ],
    });

    const res = await app.inject({
      method: "POST",
      url: "/api/v1/matching/evaluate",
      payload: spec,
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.spec_id).toBe(spec.spec_id);
    expect(["EXTEND", "GREENFIELD", "HYBRID_INTEGRATION"]).toContain(
      body.suggested_action,
    );

    await app.close();
  });
});
