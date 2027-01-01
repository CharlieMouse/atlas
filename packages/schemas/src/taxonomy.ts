import { z } from "zod";

export const TagValueSchema = z.union([z.string(), z.number(), z.boolean()]);
export type TagValue = z.infer<typeof TagValueSchema>;

export const TagsSchema = z.record(TagValueSchema);
export type DynamicTags = z.infer<typeof TagsSchema>;

export const GovernanceRoleSchema = z.enum([
  "PROCESS_OWNER",
  "PRODUCT_OWNER",
  "TECH_LEAD",
  "CHANGE_AUTHORITY",
  "SECURITY_OFFICER",
]);
export type GovernanceRole = z.infer<typeof GovernanceRoleSchema>;

export const ScopeTypeSchema = z.enum([
  "PROCESS",
  "SYSTEM",
  "CAPABILITY",
  "DOMAIN",
  "TEAM",
]);
export type ScopeType = z.infer<typeof ScopeTypeSchema>;

export const TierCriticalitySchema = z.enum([
  "TIER_1",
  "TIER_2",
  "TIER_3",
  "TIER_4",
]);
export type TierCriticality = z.infer<typeof TierCriticalitySchema>;

export const AssetTypeSchema = z.enum([
  "web_service",
  "api_gateway",
  "legacy_database",
  "excel_model",
  "event_stream",
  "batch_job",
]);
export type AssetType = z.infer<typeof AssetTypeSchema>;

export const BusinessCriticalitySchema = z.enum([
  "MISSION_CRITICAL",
  "BUSINESS_CRITICAL",
  "OPERATIONAL",
  "ADMINISTRATIVE",
]);
export type BusinessCriticality = z.infer<typeof BusinessCriticalitySchema>;

export const DataSensitivitySchema = z.enum([
  "PUBLIC",
  "INTERNAL",
  "CONFIDENTIAL",
  "RESTRICTED",
]);
export type DataSensitivity = z.infer<typeof DataSensitivitySchema>;

export const SecurityPostureSchema = z.enum([
  "COMPLIANT",
  "WARNING",
  "NON_COMPLIANT",
]);
export type SecurityPosture = z.infer<typeof SecurityPostureSchema>;

export const LineOfBusinessSchema = z.object({
  lob_id: z.string(),
  name: z.string(),
  code: z.string(),
});
export type LineOfBusiness = z.infer<typeof LineOfBusinessSchema>;

export const DepartmentNodeSchema = z.object({
  department_id: z.string(),
  lob_id: z.string(),
  name: z.string(),
  cost_center: z.string(),
  parent_department_id: z.string().nullable().optional(),
});
export type DepartmentNode = z.infer<typeof DepartmentNodeSchema>;

export const TeamNodeSchema = z.object({
  team_id: z.string(),
  department_id: z.string(),
  name: z.string(),
  lead_email: z.string().email(),
  slack_channel: z.string().optional(),
});
export type TeamNode = z.infer<typeof TeamNodeSchema>;

export const BusinessProcessSchema = z.object({
  process_id: z.string(),
  name: z.string(),
  description: z.string(),
  criticality: TierCriticalitySchema,
  owning_team_ids: z.array(z.string()),
  department_ids: z.array(z.string()),
  primary_capability_id: z.string(),
  assisted_by_system_ids: z.array(z.string()),
  process_owner_email: z.string().email(),
  change_authority_email: z.string().email(),
  tags: TagsSchema.default({}),
});
export type BusinessProcess = z.infer<typeof BusinessProcessSchema>;

export const BusinessCapabilitySchema = z.object({
  capability_id: z.string(),
  name: z.string(),
  domain_tag: z.string(),
  process_ids: z.array(z.string()),
  supporting_system_ids: z.array(z.string()),
});
export type BusinessCapability = z.infer<typeof BusinessCapabilitySchema>;

export const AssetRuntimeStackSchema = z.object({
  primary_language: z.string(),
  frameworks: z.array(z.string()).default([]),
  database_engine: z.string().optional(),
});
export type AssetRuntimeStack = z.infer<typeof AssetRuntimeStackSchema>;

export const AssetLocationSchema = z.object({
  repository_type: z.enum(["github", "ado", "network_share", "db_instance"]),
  uri: z.string(),
  default_branch: z.string().optional(),
  root_directory: z.string().optional(),
});
export type AssetLocation = z.infer<typeof AssetLocationSchema>;

export const SecurityScanStatusSchema = z.object({
  last_scanned_at: z.string(),
  cve_count_high: z.number(),
  posture: SecurityPostureSchema,
});
export type SecurityScanStatus = z.infer<typeof SecurityScanStatusSchema>;

export const TechnologyAssetSchema = z.object({
  asset_id: z.string(),
  name: z.string(),
  description: z.string(),
  asset_type: AssetTypeSchema,
  owner_team_id: z.string(),
  lead_email: z.string().email(),
  governance_tier: TierCriticalitySchema,
  runtime_stack: AssetRuntimeStackSchema,
  location: AssetLocationSchema,
  business_criticality: BusinessCriticalitySchema,
  data_sensitivity: DataSensitivitySchema,
  rpo_hours: z.number().optional(),
  rto_hours: z.number().optional(),
  security_scan_status: SecurityScanStatusSchema.optional(),
  supported_process_ids: z.array(z.string()),
  supported_team_ids: z.array(z.string()),
  tags: TagsSchema.default({}),
});
export type TechnologyAsset = z.infer<typeof TechnologyAssetSchema>;

export const GovernanceRoleAssignmentSchema = z.object({
  assignment_id: z.string(),
  user_email: z.string().email(),
  role_type: GovernanceRoleSchema,
  scope_type: ScopeTypeSchema,
  scope_id: z.string(),
  granted_at: z.string().datetime().optional(),
});
export type GovernanceRoleAssignment = z.infer<
  typeof GovernanceRoleAssignmentSchema
>;

export const TaxonomyConfigurationSchema = z.object({
  version: z.string(),
  updated_at: z.string().datetime().optional(),
  lines_of_business: z.array(LineOfBusinessSchema),
  departments: z.array(DepartmentNodeSchema),
  teams: z.array(TeamNodeSchema),
  processes: z.array(BusinessProcessSchema),
  capabilities: z.array(BusinessCapabilitySchema),
  technology_assets: z.array(TechnologyAssetSchema),
  role_assignments: z.array(GovernanceRoleAssignmentSchema),
});
export type TaxonomyConfiguration = z.infer<typeof TaxonomyConfigurationSchema>;
