# Canonical workflow: idea to production

## Status

This describes the intended MVP journey; it is not implemented. Exact states, policy gates, tooling contracts, and operational objectives require owner confirmation. The MVP supports approximately 200 ideas/month as an initial planning volume, not a validated capacity commitment.

## Lifecycle and statuses

| Status | Meaning | Permitted next actions |
|---|---|---|
| Submitted | Idea received and assigned an Atlas ID. | Validate, classify, request information. |
| Needs information | Required context is missing. | Submitter responds; return to validation. |
| Assessing | AI or human analysis is underway. | Record versioned assessment; route to triage. |
| Ready for triage | Required assessment and initial classification are available. | Human triage decision only. |
| In human review | An assigned human gate is pending. | Approve with conditions, reject, request rework, defer, or appeal if policy permits. |
| Rework required | Changes or additional evidence are required. | Revise; preserve prior versions and return to the specified stage. |
| Deferred | Work is paused for a recorded reason or trigger. | Reopen through an attributable, authorized action. |
| Approved for team handoff | Required human approvals are complete. | Create/link team backlog work. |
| Backlog accepted | An owning team accepts the work in its backlog. | Plan and deliver in the team's repository. |
| In development | Team delivery work is active. | Review, test, or return to development. |
| In review | Change is under required GitHub/team review. | Request changes or accept through the repository's own process. |
| Ready to release | Change meets configured release conditions. | Release/deployment gate if required. |
| Deploying | Deployment is in progress. | Record success, failure, or rollback. |
| Monitoring | Deployed outcome is under observation. | Resolve, reopen/escalate, or close with evidence. |
| Completed | Required deployment and monitoring evidence is recorded and closure conditions met. | Reopen only through a linked, authorized action. |
| Rejected | Human disposition declines the idea. | Appeal/reopen only through approved policy; retain history. |
| Cancelled | Authorized cancellation before completion. | Preserve reason and evidence; re-open by explicit action. |
| Blocked | A required dependency, decision, or evidence is unavailable. | Resolve blocker or record an authorized terminal disposition. |

This is a starter vocabulary. Product and engineering must validate whether statuses are persisted states, derived views, or both. No timeout, outage, failed notification, or AI result may implicitly transition a human gate.

## State transition rules

- Every transition is authorized, validated against the current state/version, attributable, and recorded with before/after state.
- A transition that creates or satisfies a human gate requires a separate authorized human decision and its required conditions/evidence.
- Rework produces a new artifact/assessment version and preserves earlier versions and decisions.
- Concurrent or duplicate requests must not create duplicate approvals or lose evidence; idempotency and conflict behavior need design.
- Invalid transitions fail explicitly and leave the prior state intact.
- External system failure produces a pending or blocked state with a recoverable error; never a success-shaped fallback.
- Reclassification or material scope/data change triggers risk and control reassessment before further gated progression.
- Rejection, deferral, cancellation, appeal, exception, and reopening are separate auditable actions, not deletion or silent state rewrites.

## Required artifacts

1. Idea record with submitter, problem/opportunity, desired outcome, scope/context, attachments or references, timestamp, and Atlas ID.
2. Classification and risk assessment with rationale, policy version, confidence/uncertainty, and reviewer where required.
3. Versioned AI assessment with source provenance, limitations, gaps, and recommendations.
4. Human triage/gate records with role, decision, conditions, rationale/attestation, and evidence.
5. Team handoff with accountable team, repository, backlog reference, acceptance criteria, and dependencies.
6. Development/review evidence linked to GitHub PRs, commits, required checks, and human review records.
7. Release/deployment evidence with source version, outcome, change references, and responsible actor/process.
8. Monitoring evidence, incidents/follow-ups, closure decision, and retained unresolved risks.

Risk-tier policy may require additional artifacts; it may not remove mandatory human authority.

## Change control

Changes to idea scope, data handled, owning team/repository, risk tier, control applicability, or release scope require a new attributable version and reassessment of affected gates. Preserve prior approvals and make clear which version they cover. GitHub changes follow repository controls; Atlas links relevant records rather than replacing GitHub history. Exceptions require a designated human risk owner, documented scope/rationale, compensating controls, expiry/review, and evidence.

## Notifications

Send appropriate email and Atlas notifications for receipt, missing information, assessment completion, gate assignment, decision, rework/defer/reject/appeal, owner/team handoff, material blocker, release/deployment outcome, monitoring escalation, and closure. Notify the submitter and responsible owners based on approved access rules. Avoid unnecessary PII/secrets in message bodies. Preferences, delivery retries, escalation intervals, and supported templates are TBD; delivery status is not approval evidence.

## MVP acceptance criteria

- A business user can submit an idea and receive a durable Atlas identifier and status.
- AI assessment produces traceable, versioned recommendations and cannot pass or approve a human gate.
- Required human roles and conditions are enforced; unauthorized, missing, or AI-only decisions cannot advance the item.
- Rework, rejection, deferral, appeal, and exceptions preserve history and produce attributable evidence.
- Risk/data classification is visible, versioned, and escalates unresolved high-risk or PII/secrets cases instead of defaulting low.
- An approved idea is accepted by a named team and linked to its team-specific backlog and repository.
- Development/review artifacts remain authoritative in GitHub; Atlas retains traceable links and required evidence.
- Release, deployment, and monitoring outcomes are linked back to the idea; failure is explicit and recoverable.
- Audit evidence captures actor, time, object/version, policy/control references, provenance, and decision conditions for each consequential transition.
- Email and Atlas notifications cover key transitions without serving as a gate decision.
- Tenant/team authorization, sensitive-data handling, and audit export/integrity expectations are verified against owner-approved requirements before production launch.
- Volume, performance, availability, retention, and security targets are measured against values agreed by their owners; this document does not invent numeric targets.
