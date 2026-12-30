# Atlas

Atlas is an enterprise platform intended to carry business ideas through AI-assisted assessment, human triage and approval, team-specific product backlogs, development, deployment, and monitoring. It coordinates the journey while GitHub and team tools retain their strengths and remain authoritative for their own records.

## Implementation status

**Not yet implemented.** This repository currently contains the initial product, architecture, governance, workflow, and agent-guidance documentation. There is no application setup, runtime, or test suite to run yet. The plans in this repository describe intended behavior, not shipped capabilities.

## MVP

The MVP is one complete, auditable journey from a business-submitted idea to deployment and monitoring. Initial planning volume is approximately 200 ideas per month; this is not a validated capacity commitment. The MVP is intended to include:

- Idea intake, status, clarification, and notifications by email and Atlas notifications.
- AI-assisted analysis and processing that can recommend but never approve a human gate.
- Role-authorized human gates with explicit approval conditions, risk-tiered controls, and evidence.
- Team-specific backlog and delivery ownership in each team's authorized repository.
- GitHub as the only planned external integration, identity source, and delivery boundary for manually added repositories.
- Traceability from idea and decision through team delivery, deployment, and monitoring.

See the [product vision](docs/product/vision.md) and [canonical idea-to-production workflow](docs/workflows/idea-to-production.md) for scope and acceptance criteria.

## Architecture summary

Atlas is organized conceptually around idea experience, workflow orchestration, AI assessment, governance and controls, identity and authorization, team delivery coordination, GitHub integration, and evidence and audit. These are responsibility boundaries, not a commitment to separate services or a particular technology stack.

GitHub remains authoritative for GitHub identity and delivery records. Atlas is intended to own its user mappings, cross-product orchestration, workflow, human gate records, and evidence index. Delivery remains team-specific in each team's repository. Human approvals are hard gates; AI, automation, timeouts, and notifications cannot satisfy them. Deployment topology, authentication design, data retention, availability objectives, and other unresolved choices are marked TBD in the relevant documents.

Read the [architecture overview](docs/architecture/overview.md), [human gates](docs/governance/human-gates.md), and [evidence and audit](docs/governance/evidence-and-audit.md) before proposing implementation details.

## Repository layout

| Path | Purpose |
|---|---|
| `docs/product/` | Product purpose, users, lifecycle, MVP, and open decisions. |
| `docs/architecture/` | Conceptual component and trust boundaries, source-of-truth responsibilities, and ADR-001 through ADR-006. |
| `docs/governance/` | Proposed risk tiers, human gates, starter controls, evidence, and audit expectations. |
| `docs/workflows/` | Canonical lifecycle, transitions, artifacts, and MVP acceptance criteria. |
| `docs/domain/` | Shared domain terminology. |
| `docs/development/` | Documentation expectations for platform and team repositories. |
| `.github/copilot-instructions.md` | Repository-wide instructions for coding agents. |
| `.github/skills/` | Focused repository-local agent skills and their index. |

## Getting started

There is no runnable application or development setup yet. For now:

1. Start with this README and the [product vision](docs/product/vision.md).
2. Follow the [documentation standard](docs/development/documentation-standard.md) when proposing or updating repository documentation.
3. Before implementation, confirm the relevant TBD decisions with the owners named in the product, architecture, and governance documents.

When implementation is introduced, its owners should add verified prerequisites, setup steps, test commands, and operational instructions here. Do not treat a proposed architecture or workflow as implemented behavior.

## Contributing

Contributions should be scoped to confirmed requirements, preserve team and tenant boundaries, and identify impacts to governance, evidence, testing, and operations. Record unresolved choices as TBD with an owner and required input rather than inventing a policy or technology. Update directly affected documentation and traceability links with implementation changes.

Before submitting an implementation change, run the focused tests and checks established by that implementation and document what was actually verified. Documentation-only contributions should validate their internal relative links and keep status claims accurate. No build or test commands are defined yet because application code has not been implemented.

## Documentation and agent guidance

- Follow the [documentation standard](docs/development/documentation-standard.md) for freshness, ownership, and traceability.
- Follow [`.github/copilot-instructions.md`](.github/copilot-instructions.md) for repository-wide agent constraints.
- Use the focused instructions indexed in [`.github/skills/`](.github/skills/README.md) for requirements, architecture, governance controls, implementation, testing, GitHub management, PR review, deployment, monitoring, audit evidence, and documentation maintenance.
- Agents must not approve human gates, must preserve evidence and provenance, must not add speculative scope, and must not invent deferred decisions.