# Architecture skill

Use this skill for component design, data flow, interfaces, trust boundaries, or technology proposals.

- Start with the logical responsibilities and source-of-truth boundaries in the [architecture overview](../../docs/architecture/overview.md); do not infer separate services from logical boundaries.
- Trace data and authority through the full idea-to-production journey. Include tenant/team isolation, untrusted inputs, AI boundaries, GitHub permissions, evidence, and failure paths.
- Preserve GitHub as authoritative for GitHub records and Atlas as authoritative for Atlas workflow/governance records. Define how conflicts are surfaced and reconciled.
- Treat GitHub as the only external integration planned for MVP. Any additional integration or changed boundary requires an explicit product decision.
- Evaluate authorization, data minimization/classification, PII/secrets, encryption, provenance, non-repudiation, availability, and recoverability. Avoid unsupported technology choices.
- Record a material accepted decision in an ADR with context, status, decision, consequences, and details still requiring confirmation.
- Mark open items **TBD** with owner and needed input; do not turn design options into accepted policy.

Source references: [architecture overview](../../docs/architecture/overview.md), [ADRs](../../docs/architecture/decisions/ADR-001-platform-decomposition.md).
