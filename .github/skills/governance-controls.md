# Governance controls skill

Use this skill to define or implement risk-tiered controls, approval gates, roles, conditions, or exceptions.

1. Read the [control framework](../../docs/governance/control-matrix.md), [risk tiers](../../docs/governance/risk-tiers.md), and [human gates](../../docs/governance/human-gates.md).
2. Identify data classification, impact, risk tier, applicability rationale, policy/control version, owner, and required evidence.
3. Treat the tiers as proposed starting guidance until governance/security/privacy owners approve thresholds and mappings. Missing or conflicting classification must be escalated, never defaulted low.
4. Enforce human authorization and gate conditions server-side/at the authoritative transition. AI, automation, silence, and service identities cannot approve.
5. Define deny, rework, defer, rejection, exception, appeal, expiry, and audit behavior; preserve prior decisions.
6. Do not fabricate the deferred 2,000-control matrix or SOC 2 mappings. Obtain the approved control set and criteria from the security/compliance owner.
7. Link each control to implementation, verification, evidence, and responsible owner; label examples as examples.

Any unresolved policy choice must remain **TBD**, with its accountable owner and required input recorded.
