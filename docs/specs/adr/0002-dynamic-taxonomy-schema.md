# [ADR-0002] Dynamic Enterprise Domain & Capability Taxonomy Schema

* **Date:** 2026-12-04
* **Status:** Accepted
* **Context/Trigger:** Expanding `/packages/schemas` with the dynamic enterprise taxonomy contracts defined in Section 3.0 of `docs/specs/TECHNICAL_SPEC.md`.
* **Deciders:** Atlas Architecture Team

---

## 1. Context & Problem Statement
Enterprise organizations evolve through reorganizations, matrixed ownership, and cross-functional processes that cannot be modeled with static compile-time enums. Section 3.0 of `docs/specs/TECHNICAL_SPEC.md` introduces a runtime graph-relational taxonomy (`TaxonomyConfiguration`) supporting many-to-many process ownership, polymorphic system assistance, and multi-hat governance role bindings.

## 2. Decision Outcome
Chosen option: **Add Zod v3 taxonomy schemas in `packages/schemas/src/taxonomy.ts` and re-export from `packages/schemas/src/index.ts`**

### Rationale
Implementing `DepartmentNodeSchema`, `TeamNodeSchema`, `BusinessProcessSchema`, `BusinessCapabilitySchema`, `GovernanceRoleAssignmentSchema`, and `TaxonomyConfigurationSchema` in `@atlas/schemas` using Zod v3 preserves a single source of truth for runtime validation and inferred TypeScript types across Spark, Loom, and backend services.

## 3. Considered Alternatives
* **Option A (Separate `@atlas/taxonomy` package):** Pros: isolated versioning. Cons: unnecessary workspace fragmentation for a core data contract that belongs in `@atlas/schemas`.
* **Option B (Add `taxonomy.ts` to `@atlas/schemas`):** Pros: co-located with Section 3 contracts, zero extra package overhead. Cons: minor addition to `@atlas/schemas` bundle.

## 4. Consequences & Blast Radius
* **Positive Impact:** Shared validation for `/api/v1/taxonomy/*` endpoints, seed fixtures, and Spark UI forms.
* **Negative Impact / Trade-offs:** None beyond standard schema maintenance.
* **Impacted Packages:** `/packages/schemas` (and downstream consumers of `@atlas/schemas`).

## 5. Spec Synchronization
* [x] `docs/specs/TECHNICAL_SPEC.md` Section 3.0 reviewed and matched
* [ ] `pnpm sync:specs` executed and verified in Git diff
