# Implementation skill

Use this skill for application or infrastructure changes after confirming implementation is in scope.

- Read applicable product, architecture, governance, and team-repository requirements before editing.
- Implement only confirmed behavior. Do not add speculative integrations, roles, risk thresholds, service topology, or retention semantics.
- Respect tenant/team authorization, GitHub scopes, data classification, and the separation between human decisions and AI recommendations.
- Make consequential transitions atomic with required authorization and evidence; failure must leave a truthful pending/blocked state.
- Preserve provenance and versions for input, AI output, human changes, control/policy references, and linked GitHub artifacts.
- Follow existing project conventions. Do not add dependencies without need and explicit scope.
- Add focused tests for changed behavior and update relevant docs and traceability references. See [testing](testing.md).
- Report validation actually performed and state any unverified material behavior plainly.

For documentation-only assignments, do not implement application code.
