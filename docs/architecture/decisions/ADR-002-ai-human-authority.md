# ADR-002: AI assistance and human authority

- **Status:** Accepted.
- **Decision owners:** Product, governance, and security owners.

## Context

AI performs analysis and heavy processing, while human approvals are hard gates with roles and approval conditions.

## Accepted decision

AI may analyze, summarize, classify provisionally, identify gaps, and recommend actions. AI, automated agents, service identities, and workflow automation must never approve, attest on behalf of a person, or bypass a manually assigned human gate. A gate advances only after an authorized human decision satisfies the configured conditions. AI output remains distinguishable from human judgment and includes provenance and uncertainty.

## Consequences

- Authorization must be checked at the gate transition, not inferred from a recommendation or prior state.
- An unavailable approver, model, or integration leaves the item pending or blocked; it does not create approval.
- Human roles, quorum, delegation, separation of duties, and exception handling need explicit policy.

## Later-confirmed details

Governance and product owners must define gate-specific roles, conditions, quorum, delegation, expiry, appeal, and emergency procedures. Until then, implementations must not invent these policies.
