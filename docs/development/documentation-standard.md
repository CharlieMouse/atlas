# Documentation standard

## Required documentation

Every platform or team repository participating in the Atlas journey should maintain documentation appropriate to its scope:

- **Repository README:** purpose, implementation status, ownership/contact, supported setup, tests, and links to relevant architecture and operations docs.
- **Product/requirements:** intended users and outcomes, lifecycle, acceptance criteria, exclusions, dependencies, and open decisions.
- **Architecture:** component responsibility, data flows, trust boundaries, source-of-truth ownership, failure behavior, and security/availability considerations.
- **Governance:** applicable controls and risk tiers, human-gate roles/conditions, evidence requirements, exceptions, and policy ownership.
- **Development:** contribution workflow, test strategy, local setup, interface/configuration contracts, and secure-development expectations.
- **Operations:** deployment, monitoring, incident response, recovery, escalation, and service ownership for implemented capabilities.
- **ADRs:** material decisions, status, consequences, and unresolved details with accountable owners.

Not every repository needs duplicate copies of platform-level policy. Link to authoritative shared guidance and document local implementation, deviations, and owner-approved exceptions.

## Freshness and ownership

Each substantive document must identify its purpose, scope/status, and an accountable role or team. Named individuals may be added where durable and appropriate. Review documentation when its behavior, API, control, ownership, or operational assumptions change, and during a review cadence defined by the owning team. Cadence is TBD until owners agree; do not claim a review date that has not occurred.

Keep implementation status explicit: distinguish current behavior from proposed design, accepted decision from TBD, and validated evidence from expectation. Remove or update stale instructions as part of code/configuration changes. Avoid promises unsupported by implementation.

## Traceability

Use stable links and identifiers to connect:

`product requirement -> architecture/component -> ADR or policy -> implementation/configuration -> tests/verification -> control/evidence -> operational outcome`

For a control or human gate, preserve its identifier/version and owner in implementation references and evidence. For a delivery change, link the originating Atlas idea and team backlog item to the relevant GitHub PR/release/deployment record. Links must be relative within the repository where practical, descriptive, and checked for validity.

## Agent and contributor expectations

Follow the repository's [Copilot instructions](../../.github/copilot-instructions.md) and focused [repository skills](../../.github/skills/README.md). Agents must not invent policy or approve human gates. Implementation changes require relevant tests and documentation updates, except explicitly documentation-only changes. Contributors should record open decisions as TBD with an owner and required input rather than filling gaps with assumptions.

## Writing and maintenance

- Use plain, direct language and ASCII by default.
- Prefer one authoritative document per topic; link rather than duplicate policy.
- Mark examples and proposed frameworks as such.
- Preserve history for decisions and consequential policy changes.
- Do not include secrets, real PII, credentials, or sensitive customer data in documentation or examples.
- Validate internal relative links when adding or moving documents.
