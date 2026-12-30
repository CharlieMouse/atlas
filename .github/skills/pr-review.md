# PR review skill

Use this skill to review changes for correctness, governance, security, and maintainability.

1. Compare the diff with the stated requirement and intended base; inspect changed code and directly relevant tests/docs.
2. Prioritize actionable defects: authorization/gate bypass, tenant/team boundary failure, incorrect source of truth, data exposure, lost provenance/evidence, unsafe failure handling, and regression risk.
3. Verify that no AI or service identity can make human decisions and that denial/unavailability is not treated as approval.
4. Check risk classification and control applicability, evidence/provenance, GitHub permission scope, PII/secrets handling, and change/deployment traceability.
5. Check tests for behavior and negative paths; do not equate passing tests with proof of security or compliance.
6. Report findings with severity, precise file/line location, impact, and a concrete correction. Distinguish confirmed defects from uncertainty.
7. Do not approve a human governance gate on behalf of a person. A code-review opinion is not a product/risk approval.
8. Keep findings limited to the requested change; do not invent policies or broaden scope.
