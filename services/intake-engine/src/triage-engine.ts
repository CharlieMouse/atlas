import { randomUUID } from "node:crypto";
import {
  TriageRecordSchema,
  type SuggestedAction,
  type TriageComment,
  type TriageRecord,
} from "@atlas/schemas";

export type TriageWorkflowState =
  | "DRAFT"
  | "IN_REVIEW"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "DISPATCHED";

const ALLOWED_TRANSITIONS: Record<
  TriageWorkflowState,
  readonly TriageWorkflowState[]
> = {
  DRAFT: ["IN_REVIEW"],
  IN_REVIEW: ["CHANGES_REQUESTED", "APPROVED"],
  CHANGES_REQUESTED: ["IN_REVIEW", "APPROVED"],
  APPROVED: ["DISPATCHED"],
  DISPATCHED: [],
};

export interface CreateTriageInput {
  spec_id: string;
  assigned_po: string;
  action_confirmed: SuggestedAction;
  initial_status?: "DRAFT" | "IN_REVIEW";
}

export interface AddCommentInput {
  author: string;
  path: string;
  text: string;
}

export interface UpdateTriageInput {
  action_confirmed?: SuggestedAction;
  assigned_po?: string;
  status?: TriageWorkflowState;
}

export function countOpenComments(record: TriageRecord): number {
  return (record.comments ?? []).filter((c) => !c.resolved).length;
}

/**
 * Creates a validated TriageRecord, defaulting to IN_REVIEW per Subsystem C.
 */
export function createTriageRecord(input: CreateTriageInput): TriageRecord {
  const status: TriageWorkflowState = input.initial_status ?? "IN_REVIEW";
  return TriageRecordSchema.parse({
    triage_id: randomUUID(),
    spec_id: input.spec_id,
    status,
    assigned_po: input.assigned_po,
    action_confirmed: input.action_confirmed,
    overridden_by_user: false,
    comments: [],
  });
}

/**
 * Appends an unresolved inline review comment to a TriageRecord.
 */
export function addTriageComment(
  record: TriageRecord,
  input: AddCommentInput,
): TriageRecord {
  const comment: TriageComment = {
    comment_id: randomUUID(),
    author: input.author,
    timestamp: new Date().toISOString(),
    path: input.path,
    text: input.text,
    resolved: false,
  };

  return TriageRecordSchema.parse({
    ...record,
    comments: [...(record.comments ?? []), comment],
  });
}

/**
 * Marks a specific inline comment thread as resolved.
 */
export function resolveTriageComment(
  record: TriageRecord,
  commentId: string,
): TriageRecord {
  const comments = record.comments ?? [];
  const idx = comments.findIndex((c) => c.comment_id === commentId);
  if (idx === -1) {
    throw new Error(`Comment '${commentId}' not found on triage record.`);
  }

  const updatedComments = comments.map((c) =>
    c.comment_id === commentId ? { ...c, resolved: true } : c,
  );

  return TriageRecordSchema.parse({
    ...record,
    comments: updatedComments,
  });
}

/**
 * Updates triage fields and enforces Subsystem C state machine transitions
 * and the zero-unresolved-comments invariant for APPROVED.
 */
export function updateTriageRecord(
  record: TriageRecord,
  patch: UpdateTriageInput,
): TriageRecord {
  const nextStatus = (patch.status ?? record.status) as TriageWorkflowState;

  if (patch.status && patch.status !== record.status) {
    const current = record.status as TriageWorkflowState;
    const allowed = ALLOWED_TRANSITIONS[current] ?? [];
    if (!allowed.includes(patch.status)) {
      throw new Error(
        `Invalid triage state transition from '${record.status}' to '${patch.status}'.`,
      );
    }

    if (patch.status === "APPROVED") {
      const openCount = countOpenComments(record);
      if (openCount > 0) {
        throw new Error(
          `Invariant violation: cannot transition to APPROVED with ${openCount} unresolved comment(s).`,
        );
      }
    }
  }

  const actionOverridden =
    patch.action_confirmed !== undefined &&
    patch.action_confirmed !== record.action_confirmed
      ? true
      : record.overridden_by_user;

  return TriageRecordSchema.parse({
    ...record,
    action_confirmed: patch.action_confirmed ?? record.action_confirmed,
    assigned_po: patch.assigned_po ?? record.assigned_po,
    status: nextStatus,
    overridden_by_user: actionOverridden,
  });
}
