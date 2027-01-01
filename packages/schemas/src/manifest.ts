import { z } from "zod";

export const SystemTierSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
]);
export type SystemTier = z.infer<typeof SystemTierSchema>;

export const SystemTypeSchema = z.enum([
  "web_service",
  "legacy_database",
  "excel_model",
  "api_gateway",
  "event_stream",
]);
export type SystemType = z.infer<typeof SystemTypeSchema>;

export const SystemOwnerSchema = z.object({
  team: z.string(),
  tech_lead_email: z.string().email(),
});
export type SystemOwner = z.infer<typeof SystemOwnerSchema>;

export const RuntimeStackSchema = z.object({
  primary_language: z.string(),
  frameworks: z.array(z.string()).optional(),
  database_engine: z.string().optional(),
});
export type RuntimeStack = z.infer<typeof RuntimeStackSchema>;

export const SystemCapabilitySchema = z.object({
  capability_id: z.string(),
  domain_tag: z.string(),
  description: z.string(),
  semantic_keywords: z.array(z.string()),
});
export type SystemCapability = z.infer<typeof SystemCapabilitySchema>;

export const DataContractTypeSchema = z.enum([
  "OpenAPI",
  "Protobuf",
  "JSONSchema",
  "SQLDDL",
  "ExcelRangeMap",
]);
export type DataContractType = z.infer<typeof DataContractTypeSchema>;

export const DataContractSchema = z.object({
  contract_type: DataContractTypeSchema,
  definition_location: z.string(),
  entities_handled: z.array(z.string()).optional(),
});
export type DataContract = z.infer<typeof DataContractSchema>;

export const RepositoryTypeSchema = z.enum([
  "github",
  "ado",
  "network_share",
  "db_instance",
]);
export type RepositoryType = z.infer<typeof RepositoryTypeSchema>;

export const SystemLocationSchema = z.object({
  repository_type: RepositoryTypeSchema,
  uri: z.string(),
  default_branch: z.string().optional(),
  root_directory: z.string().optional(),
});
export type SystemLocation = z.infer<typeof SystemLocationSchema>;

export const EnterpriseSystemManifestSchema = z.object({
  system_id: z.string(),
  name: z.string(),
  tier: SystemTierSchema,
  system_type: SystemTypeSchema,
  owner: SystemOwnerSchema,
  runtime_stack: RuntimeStackSchema,
  capabilities: z.array(SystemCapabilitySchema),
  data_contracts: z.array(DataContractSchema).optional(),
  location: SystemLocationSchema,
});
export type EnterpriseSystemManifest = z.infer<
  typeof EnterpriseSystemManifestSchema
>;
