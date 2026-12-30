# Governance control framework

## Purpose and scope

This document defines a starter framework for applying controls to Atlas work. It is not a complete control catalog, a legal interpretation, or a claim of SOC 2 compliance. Applicability depends on confirmed policy, data classification, impact, and risk tier.

The requested 2,000-control matrix is **deferred**. No 2,000 control statements are invented here. A future matrix must be developed and approved by control owners using the traceability approach below.

## Risk-tier applicability

| Tier | Starting treatment | Control application |
|---|---|---|
| Tier 1 - Low | Limited impact and no sensitive data identified. | Baseline identity, change, evidence, and monitoring controls still apply; validate classification before reducing safeguards. |
| Tier 2 - Moderate | Material business process or customer impact, or internal sensitive data. | Tier 1 plus stronger human review, documented risk treatment, and security/privacy checks appropriate to scope. |
| Tier 3 - High | PII, secrets, sensitive regulated data, high-impact decisions, or significant operational/security impact. | Tier 1 and 2 plus restricted access, explicit specialist review, stronger evidence and testing, and approved handling safeguards. |
| Tier 4 - Critical | Potential severe harm, broad tenant/platform compromise, highly sensitive data, or critical service impact. | Highest scrutiny; require explicit risk acceptance and specialist approvals before progression. Do not use until thresholds and authority are approved. |

These are proposed starting tiers, not production policy. Classification gaps, uncertainty, or conflicting signals must be escalated and must not default to Tier 1. [Risk tiers](risk-tiers.md) describes examples and TBD thresholds.

## Enterprise control categories

- Identity, authentication, authorization, least privilege, and separation of duties.
- Tenant isolation and secure configuration.
- Data classification, minimization, PII handling, and secrets prevention/redaction.
- Encryption in transit and at rest, key ownership, and credential lifecycle.
- AI input/output governance, source provenance, review, and prevention of unauthorized decisions.
- Human gates, approval conditions, exception handling, and notification.
- Secure development, code review, dependency/change management, release, and deployment.
- Logging, audit evidence, retention, export, integrity, and non-repudiation.
- Vulnerability, incident, business continuity, backup, and recovery practices.
- Availability, monitoring, alerting, and operational ownership.
- GitHub and team-repository integration permissions and boundary enforcement.
- Privacy and notification content controls.

## Starter control framework

| Control ID | Control objective | Minimum evidence | Owner |
|---|---|---|---|
| ATLAS-GOV-01 | Each idea is classified under a versioned risk/data policy before gated progression. | Classification, policy version, actor or classifier, timestamp, rationale, and unresolved fields. | Governance owner |
| ATLAS-GOV-02 | AI assessment cannot satisfy a human approval gate. | Assessment provenance and a separate authorized human decision event. | Product and engineering |
| ATLAS-GOV-03 | Only assigned, authorized human roles may decide a gate. | Role/policy snapshot, actor, decision, conditions, and authorization result. | Governance and identity owners |
| ATLAS-SEC-01 | Access to tenant and team data is scoped to authorized context. | Access-control design, test results, and relevant access/change events. | Security and engineering |
| ATLAS-SEC-02 | PII and secrets are handled according to classification policy. | Classification, approved processing/handling record, and applicable redaction or protection evidence. | Security and privacy |
| ATLAS-SEC-03 | External repository access is explicit and revocable. | Repository authorization, granted scope, owner, and revocation history. | Security and integration owner |
| ATLAS-DEL-01 | Delivery remains attributable to its owning team and repository. | Team/repository mapping and links to backlog and GitHub artifacts. | Team owner |
| ATLAS-AUD-01 | Consequential events retain provenance and integrity evidence. | Event record, evidence references, integrity verification, and export/access history. | Audit/evidence owner |
| ATLAS-OPS-01 | Deployment and monitoring outcomes are recorded with failure states visible. | Release/deployment references, monitoring coverage/result, and exception evidence. | Operations owner |

These objectives are illustrative starter controls, not assurance that implementation or audit requirements are satisfied.

## Evidence model and ownership

Each control should have a stable identifier, objective, applicability rule, risk-tier mapping, owner, implementation statement, evidence specification, test/verification method, review cadence, exception path, and version history. Evidence is linked to a specific object and policy/control version. Control owners define the control; teams implement it; independent reviewers verify it where required; compliance maps evidence to an approved framework.

## Deferred 2,000-control matrix and traceability

**Placeholder:** `[Deferred: approved 2,000-control matrix to be supplied by control-framework owner.]`

Required input and owner: the security/compliance control-framework owner must provide the authoritative control set, identifier/version scheme, applicability rules, and approved framework mappings. Product, privacy, engineering, and operations owners then confirm implementation/evidence ownership. Do not estimate or fabricate the number, content, or mapping of controls.

For each future control, maintain trace links:

`Framework requirement -> control ID/version -> risk tier/data class -> Atlas requirement -> component/process -> implementation/configuration -> test/verification -> evidence record -> owner and review date`

Use stable references rather than copying control text into many documents. Changes to a control must preserve prior versions and identify impacted requirements, implementation, tests, and evidence. SOC 2 criteria mapping and applicability require compliance-owner confirmation; no mapping is asserted by this starter framework.
