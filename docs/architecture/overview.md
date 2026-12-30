# Architecture overview

## Intent and status

This is a conceptual boundary map for Atlas, not an implemented architecture or deployment design. Product implementation has **not yet started**. Components below describe responsibilities that need to be validated by engineering and security owners; technology choices and service topology remain TBD.

## Component boundaries

| Capability boundary | Responsibility | Authority and constraints |
|---|---|---|
| Idea experience | Business intake, status, clarification, and notifications. | Atlas owns the idea record and user-visible journey state. |
| Workflow orchestration | Route work, enforce state transitions, assign human gates, and coordinate team handoff. | Must reject transitions lacking required human authority and evidence. |
| AI assessment | Summarize and analyze inputs, identify gaps and risks, and produce recommendations. | Output is advisory, attributable, and never an approval. |
| Governance and controls | Apply risk-tiered controls, approval conditions, role checks, and exception handling. | Policy decisions and gate records must be explicit and auditable. |
| Identity and authorization | Map GitHub-sourced identity to Atlas users and Atlas roles/orchestration identity. | GitHub is the identity source; Atlas owns cross-product governance roles and records. Exact auth design is TBD. |
| Team delivery coordination | Create or link team-specific backlog items and coordinate repository work. | Delivery belongs to the owning team and its authorized repository. |
| GitHub integration | Read/write only the approved repository and workflow data needed for the journey. | GitHub remains authoritative for GitHub objects and delivery records. |
| Evidence and audit | Record decisions, actors, policy/control references, provenance, and linked evidence. | Atlas is authoritative for Atlas workflow and gate evidence; GitHub is authoritative for GitHub events and artifacts. |

These are logical boundaries, not a commitment to separate deployable services. Decomposition and API/event contracts require an ADR or design proposal once requirements are known.

## Trust boundaries

1. **Tenant boundary:** tenant-owned ideas, users, controls, evidence, and integration credentials must not be exposed across tenants. Isolation mechanism and validation are TBD.
2. **Human-to-AI boundary:** submitted data and retrieved content are untrusted inputs. AI output is untrusted advice, not policy, identity, permission, or approval.
3. **Atlas-to-GitHub boundary:** access is limited to explicitly connected, manually added repositories and authorized operations. Credential handling, scopes, and app model are TBD.
4. **Team boundary:** each team's delivery is confined to its repository and ownership context; sharing data across teams requires an explicit authorization and provenance trail.
5. **Administrative boundary:** privileged configuration and role changes require least privilege, attributable actors, and auditable change evidence.
6. **Notification boundary:** email and in-product notification content must avoid unnecessary sensitive data; channel providers and delivery guarantees are TBD.

## Source-of-truth responsibilities

| Data or record | System of record |
|---|---|
| GitHub user identity | GitHub, with an Atlas mapping to a managed Atlas user. |
| Atlas roles, workflow ownership, cross-product orchestration identity | Atlas, subject to confirmed identity architecture. |
| Idea, assessment versions, risk classification, workflow state, human gate decisions, conditions, and Atlas evidence index | Atlas. |
| Repository content, issues/PRs, reviews, releases, and GitHub-side delivery events | GitHub. |
| Team backlog outside GitHub, deployment runtime state, and monitoring telemetry | The selected team or operational tool; exact sources are TBD. Atlas stores references and required attestations/evidence, not a competing source of truth. |

Conflicts must be resolved by the owner of the authoritative record. Do not silently overwrite either system; record reconciliation actor, time, inputs, and outcome.

## Data flow

1. A submitter creates an idea in Atlas. Atlas assigns an identifier, records the actor and timestamp, and acknowledges receipt.
2. Atlas classifies data and risk under the configured, versioned policy. Missing classification is treated as unresolved, not as low risk.
3. The assessment capability processes allowed inputs and returns a versioned recommendation, supporting sources, uncertainty, and identified gaps.
4. Orchestration checks required artifacts and routes the item to the human role(s) configured for its gate. Only an authorized human can decide.
5. An accepted idea is mapped to the selected team's backlog and repository. Atlas records stable links and ownership.
6. Work proceeds in GitHub and team tools. Atlas coordinates the journey and captures references/evidence without claiming ownership of those systems' records.
7. Release, deployment, and monitoring outcomes are linked to the idea. Atlas records required evidence and closes the journey only when its acceptance conditions are satisfied.

## GitHub and team repository scope

GitHub is the only external integration planned for MVP. GitHub is the identity source and delivery boundary for manually added repositories. Atlas may coordinate repository work and provide capabilities missing from existing tools, including bulk PR review, but it must preserve each PR's authorship, review evidence, and repository permissions. Bulk assistance cannot approve a human gate or impersonate a reviewer.

Delivery is team-specific within each team's repository. Repository onboarding, installation/authentication model, minimum permissions, supported repository configuration, branching conventions, and team backlog source are TBD and must be confirmed with engineering, security, and team owners before implementation.

## Audit evidence and security

Every consequential transition must be attributable and linked to the policy, control, artifact versions, actor identity, and evidence used at decision time. Preserve provenance when AI transforms or summarizes input. Audit events should be append-oriented and tamper-evident; cryptographic mechanism, retention, export, and legal-hold requirements are TBD. See [Evidence and audit](../governance/evidence-and-audit.md).

Security design must address risk-tiered controls; least privilege; tenant isolation; encryption in transit and at rest; data classification; PII and secrets minimization/redaction; safe AI processing; secure GitHub credentials; non-repudiation; and notification privacy. Specific algorithms, providers, regions, retention durations, and certifications are decisions for the relevant owners, not assumptions in this conceptual document.

Availability design must prevent partial failures from appearing as successful decisions. Failed evidence writes, unavailable GitHub access, or failed required notifications must be surfaced and recoverable. Queueing, idempotency, retries, availability objectives, backup, and disaster recovery are TBD. The platform should preserve a clear pending/blocked state when dependencies are unavailable and must never infer approval from timeout or outage.
