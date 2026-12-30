# ADR-001: Platform decomposition

- **Status:** Accepted at capability-boundary level; deployable topology TBD.
- **Decision owners:** Product and engineering architecture owners.

## Context

Atlas coordinates idea intake, AI assessment, human governance, team backlogs, development, deployment, and monitoring. The repository has no implemented system or established framework.

## Accepted decision

Define Atlas around explicit capability boundaries for idea experience, workflow orchestration, AI assessment, governance/controls, identity/authorization, team delivery coordination, GitHub integration, and evidence/audit. Keep source-of-truth ownership explicit. Do not assume that each boundary is a separate service or select a programming language, database, hosting model, or event technology in this ADR.

## Consequences

- Designs and implementation proposals must describe boundary ownership, trust boundaries, and failure behavior.
- Teams may later choose a modular monolith or multiple deployables based on validated constraints.
- Cross-boundary contracts, consistency, tenancy, scaling, and deployment details remain to be designed.

## Later-confirmed details

Engineering architecture owners must provide workload/latency requirements, deployment and tenancy constraints, availability/recovery objectives, technology standards, and operational ownership before selecting topology.
