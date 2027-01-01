import { z } from "zod";
import { SuggestedActionSchema } from "./matching.js";

export const TriageStatusSchema = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "CHANGES_REQUESTED",
  "APPROVED",
  "DISPATCHED",
  "REJECTED",
  "DEFERRED",
]);
export type TriageStatus = z.infer<typeof TriageStatusSchema>;

export const TriageCommentSchema = z.object({
  comment_id: z.string(),
  author: z.string(),
  timestamp: z.string().datetime(),
  path: z.string(),
  text: z.string(),
  resolved: z.boolean().default(false),
});
export type TriageComment = z.infer<typeof TriageCommentSchema>;

export const TriageRecordSchema = z.object({
  triage_id: z.string().uuid(),
  spec_id: z.string().uuid(),
  status: TriageStatusSchema,
  assigned_po: z.string().email(),
  action_confirmed: SuggestedActionSchema,
  overridden_by_user: z.boolean().default(false),
  comments: z.array(TriageCommentSchema).optional(),
});
export type TriageRecord = z.infer<typeof TriageRecordSchema>;

export const TargetRepositoryProviderSchema = z.enum(["github", "ado"]);
export type TargetRepositoryProvider = z.infer<
  typeof TargetRepositoryProviderSchema
>;

export const TargetRepositorySchema = z.object({
  owner: z.string(),
  repo_name: z.string(),
  provider: TargetRepositoryProviderSchema,
});
export type TargetRepository = z.infer<typeof TargetRepositorySchema>;

export const AgentContextSchema = z.object({
  spec_id: z.string(),
  action: z.string(),
  acceptance_criteria: z.array(z.record(z.unknown())),
  file_context_hints: z.array(z.string()),
});
export type AgentContext = z.infer<typeof AgentContextSchema>;

export const HandoffPayloadSchema = z.object({
  handoff_id: z.string().uuid(),
  target_repository: TargetRepositorySchema,
  issue_title: z.string(),
  issue_body: z.string(),
  structured_labels: z.array(z.string()),
  target_branch: z.string().default("main"),
  agent_context: AgentContextSchema,
});
export type HandoffPayload = z.infer<typeof HandoffPayloadSchema>;
