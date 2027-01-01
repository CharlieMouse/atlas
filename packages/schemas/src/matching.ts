import { z } from "zod";

export const SuggestedActionSchema = z.enum([
  "EXTEND",
  "GREENFIELD",
  "HYBRID_INTEGRATION",
]);
export type SuggestedAction = z.infer<typeof SuggestedActionSchema>;

export const ModificationScopeSchema = z.enum([
  "DATABASE_MIGRATION",
  "API_ENDPOINT",
  "UI_COMPONENT",
  "BUSINESS_LOGIC",
]);
export type ModificationScope = z.infer<typeof ModificationScopeSchema>;

export const RiskLevelSchema = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const ImpactedSystemSchema = z.object({
  system_id: z.string(),
  relevance_score: z.number().min(0.0).max(1.0),
  matched_capabilities: z.array(z.string()),
  modification_scope: ModificationScopeSchema,
  risk_level: RiskLevelSchema.optional(),
});
export type ImpactedSystem = z.infer<typeof ImpactedSystemSchema>;

export const CapabilityMatchResultSchema = z.object({
  match_id: z.string().uuid(),
  spec_id: z.string().uuid(),
  suggested_action: SuggestedActionSchema,
  confidence_score: z.number().min(0.0).max(1.0),
  impacted_systems: z.array(ImpactedSystemSchema),
  rationale: z.string(),
});
export type CapabilityMatchResult = z.infer<
  typeof CapabilityMatchResultSchema
>;
