# Evidence and audit

## Purpose

Atlas must retain attributable evidence of consequential actions across the idea-to-production journey. Evidence supports governance, investigation, SOC 2 readiness, and non-repudiation expectations; this document does not claim SOC 2 compliance. Framework scope, retention, export, and integrity requirements require owner confirmation.

## Evidence required by stage

| Stage | Minimum evidence |
|---|---|
| Intake | Idea ID/version, submitter identity, submitted fields and attachments/references, classification state, received time, and acknowledgment outcome. |
| Assessment | Input references/versions, AI system/model/version where available, prompt/configuration or processing version where policy permits, generated output/version, source provenance, uncertainty, and human corrections. |
| Classification and triage | Risk/data classification and policy version, rationale, reviewer, disposition, outstanding information, and conditions. |
| Human gate | Gate/policy version, decision, authorized human and role snapshot, authorization result, rationale/attestation, conditions, evidence snapshot/references, and timestamp. |
| Team handoff | Owning team, repository and backlog references, accepted scope, acceptance criteria, mapping/links, and handoff actor/time. |
| Development and review | GitHub repository/ref/commit/PR links, review and test references, change-control records, and provenance to the approved idea. GitHub remains authoritative for its records. |
| Release and deployment | Release/deployment identifier and source version, approval/change references, result/time, environment identifier as permitted, rollback/exception records, and responsible actor or automation identity. |
| Monitoring and closure | Monitoring coverage and source, outcome/window, incident or follow-up references, closure decision/actor, and remaining risks/actions. |
| Administration | Role, policy, integration, and configuration changes with actor, before/after version or diff, time, reason, and authorization. |

Exact mandatory fields and evidence sampling vary by approved risk tier and control policy.

## Audit event shape

Every consequential event should capture, as applicable:

- Stable event ID, event type, schema version, and tenant/context identifier.
- Event time and ingestion/recording time, with clock source/precision expectations to be confirmed.
- Actor identity, actor type (human/service/AI), Atlas role snapshot, and authorization outcome.
- Target object ID/type and version; prior and resulting state.
- Action and decision outcome, rationale or attestation, and conditions.
- Applicable workflow, risk, data-classification, policy, and control IDs/versions.
- Provenance references to source inputs, transformed outputs, GitHub/team records, and evidence artifacts.
- Integrity metadata or evidence hash/signature reference, when supported by the approved design.
- Correlation/request ID and outcome/error details for retries and integrations.

Store only necessary sensitive details in audit events. Use protected references for restricted artifacts and ensure their access is independently controlled.

## Provenance and non-repudiation

Preserve lineage from submitted idea and source artifacts through AI transformations, human edits/decisions, backlog items, code changes, release, deployment, and monitoring. Record source/version, actor or process, time, and transformation relationship. AI-produced material must be labeled and attributable; it must not be represented as human-authored or approved.

Non-repudiation requires reliable identity, authorization, protected event integrity, and controlled administrative access. The specific signing, append-only storage, key custody, clock, and verification mechanisms are TBD for security and engineering owners. Hashes alone do not prove who acted or make records immutable.

## Retention, export, and tamper evidence

Evidence must be retrievable by authorized auditors and investigators, exportable with metadata and integrity/provenance references, and protected against unauthorized alteration or deletion. Define retention, deletion, legal hold, backups, export format, access logging, integrity verification, and incident handling with security, privacy, compliance, and legal owners. Do not invent durations or claim immutability before design validation.

Exports should preserve stable IDs, versions, timestamps, actor types, source links, policy/control versions, and integrity data. Restrict exported PII/secrets and record who exported what and when.

## SOC 2 mapping

SOC 2 criteria scope, applicable trust-services categories, control mapping, evidence sufficiency, auditor expectations, and period of operation are TBD and must be approved by compliance. The control framework in [Control matrix](control-matrix.md) is a starter taxonomy, not an attestation. Map each approved requirement to a versioned control, owner, implementation, verification, evidence, and review period.

## Source-of-truth boundaries

Atlas is authoritative for ideas, assessments, classifications, workflow transitions, human gate decisions, Atlas roles, control/policy versions it manages, and its evidence index/audit events. GitHub is authoritative for GitHub identity, repositories, issues/PRs, reviews, releases, and GitHub-side events. Team backlog, deployment runtime, email, and monitoring systems remain authoritative for their own records. Atlas should retain references and necessary evidence, reconcile conflicts explicitly, and never silently replace source records.
