# Atlas

## 1. Purpose & Problem Solved
- An enterprise-grade agentic software delivery ecosystem ("Software Factory") bridging non-technical business stakeholders and systems engineering.
- Translates raw business intent into validated, machine-readable engineering specifications (`StructuredRequirementSpec`), matches proposals against an enterprise capability/asset registry to prevent duplicate builds (extend vs. greenfield), and enforces human-in-the-loop Product Owner triage before handing off to autonomous coding agents.

## 2. Target Audience & Access Needs
- **Who uses it:** Business Stakeholders (submitters), Product Owners (triage reviewers), Lead Architects / Engineering Leads, and Operations / SRE Leads.
- **Primary devices:** Desktop browser workspace used during internal enterprise intake, architecture review, and governance workflows.
- **Usage context:** Internal enterprise platform; currently local development only with no authentication or public deployment.

## 3. Status & Maturity
- **Current status:** Prototype
- **Known gaps or next steps:**
  - End-to-end vertical slice works for **Atlas Spark** (`@atlas/spark` + `@atlas/intake-engine` + `@atlas/schemas`) covering Stages 1–4 (Intake, Socratic Interrogation, Capability Matching, PR-style Triage Review).
  - Planned pillars (`apps/prism`, `apps/pulse`, `agents/loom`) and supporting packages/services (`packages/ast-analyzer`, `packages/contracts`, `packages/vector-store`, `services/github-dispatcher`, `services/matching-engine`, `services/telemetry-collector`) are currently empty stubs.
  - Session and triage state use in-memory `Map`s rather than a persistent database; interrogation/matching are deterministic/rule-based until Claude LLM and GitHub/ADO webhook dispatch are wired.

## 4. Technical Stack & Hosting
- **Frontend / Backend / Language:** pnpm (`12.26.0`) + Turborepo monorepo in TypeScript 7. Frontend (`apps/spark`) uses React 19, Vite 6, Tailwind CSS 4; backend (`services/intake-engine`) uses Node.js, Fastify 5, `@fastify/cors`, `tsx`; schemas (`packages/schemas`) use Zod 3; tests use Vitest 3.
- **Data / Storage:** In-memory `Map`s for sessions/triage and static JSON taxonomy seed (`packages/schemas/seeds/investments-taxonomy.json`).
- **Hosting & Deployment:** Local development only (no Cloudflare or cloud deployment configured yet).

## 5. Authentication Tier
- **Selected Tier:** `None`
- **Implementation notes:** No authentication or session middleware implemented yet; submitter and Product Owner identities are passed in API request bodies. Future production phases will require enterprise SSO/RBAC aligned with `TaxonomyConfiguration`.

## 6. Key Features & Capabilities
- **5-Stage Intake Stepper UI (`@atlas/spark`):** Guided progression across Idea Ingestion, Socratic Interrogation, Capability Matching, PO Triage Review, and Dispatch Handoff.
- **Deterministic Interrogation & Rubric Scoring:** Conversational turn parser and completeness evaluator compiling validated `StructuredRequirementSpec` objects.
- **Dynamic Enterprise Taxonomy:** Schema-validated graph of Lines of Business, Departments, Teams, Business Processes, Capabilities, Technology Assets, and Governance Roles.
- **Capability Matching Engine:** Evaluates specs against registered enterprise assets and recommends `EXTEND_EXISTING` vs. `GREENFIELD` routing.
- **PR-Style Triage Workflow:** Create triage records, post/resolve inline comments by path, assign PO / confirmed action, and advance triage status via `/api/v1/triage/*`.
- **ADR Governance Tooling:** `check:adr` and `sync:specs` scripts enforcing Architectural Decision Records (`docs/specs/adr/0001`–`0004`).

## 7. Local Development & Verification
- **Install command:** `pnpm install`
- **Dev command:** `pnpm dev` (Spark UI on `:3000`, Intake Engine on `:3001`)
- **Build / test / typecheck command:** `pnpm typecheck`, `pnpm build`, `pnpm test`, `pnpm check:adr`, `pnpm sync:specs`

## 8. Dependencies & Cross-Repo Notes
- **External APIs / Shared Services:** None required for the current prototype (Anthropic Claude API and GitHub/ADO webhooks are planned for later phases).
- **Notable Constraints:** Ground-truth specs live in `docs/specs/CAPABILITY_SPEC.md`, `docs/specs/TECHNICAL_SPEC.md`, and `docs/specs/adr/`; see repo-local `AGENTS.md` for mandatory ADR and monorepo rules.
