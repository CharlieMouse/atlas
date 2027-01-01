import { describe, expect, it } from "vitest";
import {
  addTriageComment,
  createTriageRecord,
  resolveTriageComment,
  updateTriageRecord,
} from "../src/index.js";
import { buildServer } from "../src/server.js";

const SPEC_ID = "22222222-2222-4222-8222-222222222222";

describe("@atlas/intake-engine triage state machine", () => {
  it("transitions DRAFT -> IN_REVIEW -> CHANGES_REQUESTED -> IN_REVIEW -> APPROVED -> DISPATCHED", () => {
    let record = createTriageRecord({
      spec_id: SPEC_ID,
      assigned_po: "po@atlas.enterprise",
      action_confirmed: "EXTEND",
      initial_status: "DRAFT",
    });
    expect(record.status).toBe("DRAFT");

    record = updateTriageRecord(record, { status: "IN_REVIEW" });
    expect(record.status).toBe("IN_REVIEW");

    record = updateTriageRecord(record, { status: "CHANGES_REQUESTED" });
    expect(record.status).toBe("CHANGES_REQUESTED");

    record = updateTriageRecord(record, { status: "IN_REVIEW" });
    expect(record.status).toBe("IN_REVIEW");

    record = updateTriageRecord(record, {
      status: "APPROVED",
      action_confirmed: "HYBRID_INTEGRATION",
    });
    expect(record.status).toBe("APPROVED");
    expect(record.overridden_by_user).toBe(true);

    record = updateTriageRecord(record, { status: "DISPATCHED" });
    expect(record.status).toBe("DISPATCHED");
  });

  it("blocks APPROVED when unresolved comments exist, and allows APPROVED once resolved", () => {
    let record = createTriageRecord({
      spec_id: SPEC_ID,
      assigned_po: "po@atlas.enterprise",
      action_confirmed: "EXTEND",
    });
    expect(record.status).toBe("IN_REVIEW");

    record = addTriageComment(record, {
      author: "po@atlas.enterprise",
      path: "/acceptance_criteria/0",
      text: "Verify AD group check on override.",
    });
    expect(record.comments).toHaveLength(1);
    expect(record.comments?.[0]?.resolved).toBe(false);

    expect(() =>
      updateTriageRecord(record, { status: "APPROVED" }),
    ).toThrow(/Invariant violation/);

    const commentId = record.comments![0]!.comment_id;
    record = resolveTriageComment(record, commentId);
    expect(record.comments?.[0]?.resolved).toBe(true);

    record = updateTriageRecord(record, { status: "APPROVED" });
    expect(record.status).toBe("APPROVED");
  });

  it("enforces triage invariants through REST endpoints", async () => {
    const app = await buildServer();

    const createRes = await app.inject({
      method: "POST",
      url: "/api/v1/triage/records",
      payload: {
        spec_id: SPEC_ID,
        assigned_po: "po@atlas.enterprise",
        action_confirmed: "EXTEND",
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = createRes.json();
    expect(created.status).toBe("IN_REVIEW");

    const commentRes = await app.inject({
      method: "POST",
      url: `/api/v1/triage/records/${created.triage_id}/comments`,
      payload: {
        author: "po@atlas.enterprise",
        path: "/acceptance_criteria/1",
        text: "Clarify timeout retry count.",
      },
    });
    expect(commentRes.statusCode).toBe(201);
    const withComment = commentRes.json();
    expect(withComment.open_comments_count).toBe(1);

    // Blocked while thread is open
    const blockedApprove = await app.inject({
      method: "PATCH",
      url: `/api/v1/triage/records/${created.triage_id}`,
      payload: { status: "APPROVED" },
    });
    expect(blockedApprove.statusCode).toBe(409);

    // Resolve thread
    const commentId = withComment.comments[0].comment_id;
    const resolveRes = await app.inject({
      method: "PATCH",
      url: `/api/v1/triage/records/${created.triage_id}/comments/${commentId}/resolve`,
    });
    expect(resolveRes.statusCode).toBe(200);
    expect(resolveRes.json().open_comments_count).toBe(0);

    // Now approval succeeds
    const approveRes = await app.inject({
      method: "PATCH",
      url: `/api/v1/triage/records/${created.triage_id}`,
      payload: { status: "APPROVED" },
    });
    expect(approveRes.statusCode).toBe(200);
    expect(approveRes.json().status).toBe("APPROVED");

    await app.close();
  });
});
