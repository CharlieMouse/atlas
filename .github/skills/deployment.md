# Deployment skill

Use this skill for release readiness, deployment, rollback, or deployment evidence.

- Confirm the approved change, owning team, authorized team repository, source commit/release, required reviews/checks, and risk-tier controls.
- Human release/deployment gates are hard gates when policy requires them. Verify assigned human authority and conditions; automation may execute but cannot provide approval.
- Ensure required evidence and monitoring/rollback readiness exist before the authorized transition. Never treat missing evidence or service outage as a pass.
- Keep GitHub authoritative for release and repository records; link Atlas governance and team operational records rather than overwriting them.
- Record environment and deployment actor/process, version, time, outcome, relevant approvals, and rollback/exception references while avoiding secrets and unnecessary PII.
- On failure, preserve the failed state, report the blocker, follow the approved rollback/incident procedure, and retain evidence.
- Do not invent environments, deployment targets, SLOs, retention, or release policy. Mark missing owner-confirmed details **TBD**.

Source references: [workflow](../../docs/workflows/idea-to-production.md), [evidence and audit](../../docs/governance/evidence-and-audit.md).
