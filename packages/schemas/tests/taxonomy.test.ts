import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  BusinessProcessSchema,
  GovernanceRoleAssignmentSchema,
  TagsSchema,
  TaxonomyConfigurationSchema,
  TechnologyAssetSchema,
} from "../src/index.js";

describe("Dynamic Taxonomy Model", () => {
  it("validates seeds/investments-taxonomy.json against TaxonomyConfigurationSchema", () => {
    const seedPath = resolve(
      process.cwd(),
      "seeds/investments-taxonomy.json",
    );
    const raw = JSON.parse(readFileSync(seedPath, "utf-8"));
    const parsed = TaxonomyConfigurationSchema.parse(raw);

    expect(parsed.lines_of_business[0]?.name).toBe("Investments");
    expect(parsed.departments).toHaveLength(4);
    expect(parsed.teams).toHaveLength(4);
    expect(parsed.technology_assets).toHaveLength(4);

    const marginCall = parsed.processes.find(
      (p) => p.process_id === "proc-intraday-margin-call",
    );
    expect(marginCall).toBeDefined();
    expect(marginCall?.owning_team_ids).toEqual([
      "team-collateral-ops",
      "team-market-credit-risk",
    ]);
    expect(marginCall?.assisted_by_system_ids).toEqual([
      "asset-legacy-margin-db",
      "asset-margin-excel-model",
      "asset-risk-analytics-py",
    ]);
    expect(marginCall?.tags).toMatchObject({
      makerCheckerRequired: true,
      regulatoryRegime: "EMIR",
      slaCutoffHourUtc: 16,
    });

    // Verify multi-hat role assignments for the same user
    const elenaRoles = parsed.role_assignments.filter(
      (r) => r.user_email === "elena.vance@atlas.enterprise",
    );
    expect(elenaRoles.map((r) => r.role_type)).toEqual([
      "PROCESS_OWNER",
      "TECH_LEAD",
    ]);
  });

  it("rejects missing required fields such as data_sensitivity or criticality", () => {
    const missingSensitivity = TechnologyAssetSchema.safeParse({
      asset_id: "asset-incomplete",
      name: "Incomplete Asset",
      description: "Missing data_sensitivity field",
      asset_type: "web_service",
      owner_team_id: "team-collateral-ops",
      lead_email: "lead@atlas.enterprise",
      governance_tier: "TIER_2",
      runtime_stack: { primary_language: "TypeScript", frameworks: [] },
      location: {
        repository_type: "github",
        uri: "https://github.com/atlas/incomplete",
      },
      business_criticality: "OPERATIONAL",
      supported_process_ids: ["proc-intraday-margin-call"],
      supported_team_ids: ["team-collateral-ops"],
    });
    expect(missingSensitivity.success).toBe(false);

    const missingCriticality = BusinessProcessSchema.safeParse({
      process_id: "proc-incomplete",
      name: "Incomplete Process",
      description: "Missing criticality field",
      owning_team_ids: ["team-collateral-ops"],
      department_ids: ["dept-investment-ops"],
      primary_capability_id: "cap-collateral-settlement",
      assisted_by_system_ids: ["asset-legacy-margin-db"],
      process_owner_email: "owner@atlas.enterprise",
      change_authority_email: "authority@atlas.enterprise",
    });
    expect(missingCriticality.success).toBe(false);
  });

  it("accepts primitive custom tags and rejects nested objects or functions in tags", () => {
    const validTags = TagsSchema.parse({
      makerCheckerRequired: true,
      hasVbaPassword: true,
      annualLicenseCost: 45000,
      regulatoryRegime: "EMIR",
    });
    expect(validTags).toEqual({
      makerCheckerRequired: true,
      hasVbaPassword: true,
      annualLicenseCost: 45000,
      regulatoryRegime: "EMIR",
    });

    const nestedObjectTag = TagsSchema.safeParse({
      nested: { invalid: true },
    });
    expect(nestedObjectTag.success).toBe(false);

    const functionTag = TagsSchema.safeParse({
      fn: () => "not allowed",
    });
    expect(functionTag.success).toBe(false);
  });

  it("rejects invalid governance roles", () => {
    const badRole = GovernanceRoleAssignmentSchema.safeParse({
      assignment_id: "role-bad",
      user_email: "user@atlas.enterprise",
      role_type: "SUPER_ADMIN",
      scope_type: "SYSTEM",
      scope_id: "asset-legacy-margin-db",
    });
    expect(badRole.success).toBe(false);
  });
});
