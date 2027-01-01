# [ADR-0001] Core Data Contracts Using Zod v3 in @atlas/schemas

* **Date:** 2026-12-04
* **Status:** Accepted
* **Context/Trigger:** Implementing Section 3 ("Data Contracts & Schemas") of `docs/specs/TECHNICAL_SPEC.md` in `/packages/schemas`.
* **Deciders:** Atlas Architecture Team

---

## 1. Context & Problem Statement
Section 3 of `docs/specs/TECHNICAL_SPEC.md` defines six JSON Schema contracts (`IdeaIntakeRequest`, `StructuredRequirementSpec`, `EnterpriseSystemManifest`, `CapabilityMatchResult`, `TriageRecord`, and `HandoffPayload`) that govern all internal bus traffic, persistent store entities, and validation gates across the Atlas monorepo. We need a single source of truth that provides both runtime payload validation and compile-time TypeScript types across apps, services, and agents.

## 2. Decision Outcome
Chosen option: **Zod v3 (`zod`) schemas with `z.infer` TypeScript types in `@atlas/schemas`**

### Rationale
Zod v3 provides composable runtime validation (UUIDs, emails, ISO-8601 datetimes, numeric bounds, discriminated enums, and defaults) with zero codegen step and first-class TypeScript type inference (`z.infer<typeof Schema>`), matching the canonical Section 3 JSON Schemas while remaining lightweight for both browser apps (`spark`, `prism`, `pulse`) and backend services.

## 3. Considered Alternatives
* **Option A (JSON Schema + Ajv + json-schema-to-typescript):** Pros: native JSON Schema Draft 2020-12 execution. Cons: requires a separate build/codegen pipeline to keep TypeScript types in sync.
* **Option B (Zod v3):** Pros: single-source runtime validation and static TypeScript types, zero codegen, idiomatic TypeScript ergonomics. Cons: requires keeping Zod definitions aligned with `TECHNICAL_SPEC.md` JSON Schemas.

## 4. Consequences & Blast Radius
* **Positive Impact:** Shared runtime validation and inferred types across all `/apps/*`, `/services/*`, `/packages/*`, and `/agents/*` packages.
* **Negative Impact / Trade-offs:** Adds `zod` (`^3.24.2`) as a runtime dependency of `@atlas/schemas`.
* **Impacted Packages:** `/packages/schemas` (and downstream workspace consumers).

## 5. Spec Synchronization
* [x] `docs/specs/TECHNICAL_SPEC.md` Section 3 reviewed and matched 1:1
* [ ] `pnpm sync:specs` executed and verified in Git diff
