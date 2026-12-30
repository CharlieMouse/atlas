# Human gates

## Principles

Human approvals are hard gates. An AI recommendation, automated check, elapsed time, service account, missing response, integration failure, or notification delivery is never approval. Each gate has explicit conditions and permitted human roles. The authoritative gate decision is an Atlas record with evidence.

## Standard roles

| Role | Responsibility | Gate authority |
|---|---|---|
| Submitter | Provides idea context and responds to questions. | No approval authority by default. |
| Product/triage reviewer | Assesses fit, completeness, and disposition. | Only gates explicitly assigned by policy. |
| Business sponsor/owner | Confirms value, priority, and business acceptance. | Only gates explicitly assigned by policy. |
| Team product owner | Accepts and prioritizes work in a team's backlog. | Team handoff/backlog gate if assigned. |
| Engineering owner | Confirms feasibility, ownership, and delivery readiness. | Only gates explicitly assigned by policy. |
| Security/privacy/risk reviewer | Reviews applicable risks, controls, and exceptions. | Required specialist gates based on approved policy. |
| Release/deployment owner | Confirms release or deployment readiness where required. | Only release/deployment gates explicitly assigned by policy. |
| Atlas administrator | Administers Atlas configuration and access. | No implicit business or risk approval authority. |

Assignments, role qualification, separation of duties, quorum, delegation, and conflict-of-interest rules are TBD and require governance and identity-owner approval.

## Stages and approval conditions

The exact gates and role assignments must be configured and approved before production use. A starter sequence is:

| Stage | Gate purpose | Example required conditions | Eligible approver |
|---|---|---|---|
| Triage disposition | Decide whether the idea advances, needs work, is deferred, or is rejected. | Required intake fields, assessment reviewed, initial risk/classification visible. | Assigned product/triage reviewer; business owner where policy requires. |
| Risk and control review | Accept treatment for applicable risk and controls. | Risk tier confirmed, required control evidence present, exceptions explicitly dispositioned. | Assigned risk/security/privacy reviewer(s). |
| Team backlog acceptance | Establish accountable delivery ownership and scope. | Owning team/repository identified, acceptance criteria and dependencies recorded. | Team product owner and engineering owner as configured. |
| Release/deployment readiness | Authorize controlled release/deployment where a human gate is required. | Required tests/reviews, change approvals, rollback/monitoring readiness, and release evidence linked. | Authorized release/deployment owner(s). |
| Operational closure | Confirm deployment and monitoring evidence is complete. | Deployment result, monitoring coverage/outcome, unresolved incidents or follow-up actions recorded. | Operations owner or other role defined by policy. |

Conditions in this table are examples, not final policy. Control/risk owners must approve the actual conditions and role mapping.

## AI prohibitions

AI must not:

- Cast, sign, attest, or simulate a human approval.
- Choose an approver, assign itself a role, override a denial, or satisfy a quorum.
- Advance a gated state based on confidence, inferred consent, silence, timeout, or notification delivery.
- Suppress material uncertainty, missing evidence, dissent, risk, or a human condition.
- Convert a recommendation into an approved policy or control exception.

AI may prepare a recommendation and supporting summary. The human must see the decision context and remain responsible for the recorded decision.

## Decision outcomes and rework

- **Approve/advance:** Record the authorized actor, gate, rationale or required attestation, conditions, evidence snapshot/references, applicable policy version, and time. Conditions remain tracked until satisfied.
- **Reject:** Preserve the decision and rationale, notify the submitter and relevant owners, and close or retain the record according to policy. Reopening is a new attributable action.
- **Request rework:** Return to a named prior stage with required changes, owner, and due date if policy defines one. Preserve prior versions and gate decisions.
- **Defer:** Record reason, owner, review trigger/date if known, and notification. Deferred is not approved.
- **Appeal:** Provide an appeal route to an independent authorized reviewer or governance owner. Appeal does not erase or silently replace the original decision; resolution is a linked event. Appeal authority and deadlines are TBD.
- **Exception:** Record scope, rationale, risk acceptance, compensating controls, approver, expiry/review date, and affected control versions. Only designated roles may accept it.

## Evidence and notifications

Gate evidence includes gate identifier and version, decision, approver identity and role snapshot, authorization result, timestamp, rationale/attestation, conditions, applicable risk/control/policy versions, evidence references and hashes where available, and any delegation or exception basis. Preserve previous decisions when rework creates a new assessment.

Notify the submitter and responsible owners when an item is received, needs information, enters a gate, receives a decision, is returned/deferred, changes owner, or encounters a material blocker. Notifications via email and Atlas notifications are expected; exact channel preferences, delivery guarantees, escalation timing, and message content are TBD. Notifications inform users but never constitute an approval or evidence of delivery completion.
