# Testing skill

Use this skill to design, add, or run verification for Atlas changes.

1. Derive tests from acceptance criteria, risk tier, control objective, and failure behavior rather than implementation details alone.
2. For human gates, test that authorized human decisions can progress only when conditions/evidence are satisfied, and that AI, service identity, unauthorized users, silence, timeout, or outage cannot approve.
3. For workflow transitions, test invalid/stale/duplicate requests, rework versioning, explicit errors, and evidence retention.
4. For security-sensitive behavior, test tenant/team isolation, least privilege, data classification, PII/secrets handling, and GitHub boundary permissions as applicable.
5. For integrations, test unavailable/partial responses, revocation, retries/idempotency, and source-of-truth reconciliation.
6. For deployment/monitoring, verify success and failure evidence are linked to the correct idea, release, and repository.
7. Run the smallest relevant existing test/lint/type-check commands. Do not invent successful outcomes; record what ran and what remains unverified.
8. Documentation-only changes require link and content checks, not application builds.

Do not use production secrets or real PII in test fixtures. Prefer synthetic data and controlled test identities.
