# Atlas Repository — Agent Operating Guidelines

You are developing the Atlas platform inside this Turborepo monorepo. Follow these non-negotiable rules:

## 1. Ground Truth & Specifications
- Always inspect `docs/specs/TECHNICAL_SPEC.md` for schemas, folder layouts, and component contracts.
- Always inspect `docs/specs/CAPABILITY_SPEC.md` for user roles, workflows, and human-in-the-loop gates.
- Do not invent new schemas, routes, or protocols that contradict these specifications.

## 2. Architectural Decision Records (ADRs) are Mandatory
Whenever a task involves:
- Altering or expanding a data contract in `/packages/schemas` or `/packages/contracts`
- Modifying human-in-the-loop gate criteria
- Making a technology trade-off (e.g., state management, web worker layouts)

You MUST:
1. Create a new numbered ADR file in `docs/specs/adr/` using `docs/specs/adr/TEMPLATE.md` (e.g., `docs/specs/adr/0001-state-management.md`).
2. Run `pnpm check:adr` to ensure verification passes.

## 3. Strict Monorepo Boundaries
- Apps (`/apps/*`) must never directly import other apps.
- All shared schemas and utilities must reside in `/packages/*`.
- Scope your edits strictly to the package/app specified in your task prompt.
- Favour deterministic code and scripts over uncontrolled LLM calls.