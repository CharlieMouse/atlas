import { z } from "zod";

export const BusinessUnitSchema = z.enum([
  "Trading",
  "Risk",
  "Operations",
  "Finance",
  "Compliance",
  "Sales",
]);
export type BusinessUnit = z.infer<typeof BusinessUnitSchema>;

export const UrgencySchema = z.enum(["Low", "Medium", "High", "Critical"]);
export type Urgency = z.infer<typeof UrgencySchema>;

export const SubmitterSchema = z.object({
  email: z.string().email(),
  name: z.string(),
  role: z.string(),
});
export type Submitter = z.infer<typeof SubmitterSchema>;

export const IdeaIntakeRequestSchema = z.object({
  intake_id: z.string().uuid(),
  submitter: SubmitterSchema,
  business_unit: BusinessUnitSchema,
  raw_description: z.string().min(20),
  urgency: UrgencySchema.default("Medium"),
});
export type IdeaIntakeRequest = z.infer<typeof IdeaIntakeRequestSchema>;

export const ActorSchema = z.object({
  role: z.string(),
  permissions: z.array(z.string()),
});
export type Actor = z.infer<typeof ActorSchema>;

export const FunctionalRequirementSchema = z.object({
  id: z.string(),
  description: z.string(),
  input_data: z.record(z.unknown()),
  output_data: z.record(z.unknown()),
});
export type FunctionalRequirement = z.infer<typeof FunctionalRequirementSchema>;

export const GherkinScenarioSchema = z.object({
  scenario_id: z.string(),
  title: z.string(),
  given: z.array(z.string()),
  when: z.array(z.string()),
  then: z.array(z.string()),
});
export type GherkinScenario = z.infer<typeof GherkinScenarioSchema>;

export const SecurityClassificationSchema = z.enum([
  "Public",
  "Internal",
  "Confidential",
  "Restricted",
]);
export type SecurityClassification = z.infer<
  typeof SecurityClassificationSchema
>;

export const NonFunctionalRequirementsSchema = z.object({
  latency_sla_ms: z.number().int(),
  security_classification: SecurityClassificationSchema,
  availability_target: z.number().min(90.0).max(99.999),
});
export type NonFunctionalRequirements = z.infer<
  typeof NonFunctionalRequirementsSchema
>;

export const StructuredRequirementSpecSchema = z.object({
  spec_id: z.string().uuid(),
  intake_id: z.string().uuid(),
  title: z.string().max(120),
  domain: z.string(),
  actors: z.array(ActorSchema),
  functional_requirements: z.array(FunctionalRequirementSchema),
  acceptance_criteria: z.array(GherkinScenarioSchema),
  non_functional_requirements: NonFunctionalRequirementsSchema,
  completeness_score: z.number().min(0.0).max(1.0),
});
export type StructuredRequirementSpec = z.infer<
  typeof StructuredRequirementSpecSchema
>;
