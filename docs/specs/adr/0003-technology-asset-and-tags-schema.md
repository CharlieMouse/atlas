# [ADR-0003] TechnologyAsset and Extensible Tags in Taxonomy Schema

* **Date:** 2026-12-04
* **Status:** Accepted
* **Context/Trigger:** Aligning `/packages/schemas/src/taxonomy.ts` with the updated Section 3.0 of `docs/specs/TECHNICAL_SPEC.md` (`TechnologyAssetSchema`, `TagsSchema`, and expanded `BusinessProcessSchema`).
* **Deciders:** Atlas Architecture Team

---

## 1. Context & Problem Statement
Section 3.0 of `docs/specs/TECHNICAL_SPEC.md` was expanded to include `TechnologyAsset` entities (with `business_criticality`, `data_sensitivity`, `security_scan_status`, RPO/RTO targets, and repository location) as well as extensible `tags` (`Record<string, string | number | boolean>`) on both `BusinessProcess` and `TechnologyAsset`.

## 2. Decision Outcome
Chosen option: **Update `packages/schemas/src/taxonomy.ts` with `TagsSchema`, `TechnologyAssetSchema`, and updated `BusinessProcessSchema` / `TaxonomyConfigurationSchema`**

### Rationale
Enforces strict typing on core architectural, compliance, and security invariants while permitting open-ended primitive key-value `tags` for operational metadata without schema churn.

## 3. Considered Alternatives
* **Option A (Untyped `z.record(z.unknown())` for tags):** Pros: accepts any JSON. Cons: allows nested objects or arbitrary structures that complicate indexing and UI rendering.
* **Option B (Strict primitive `TagsSchema`):** Pros: restricts tags to `string | number | boolean`, safe for flat metadata indexing and validation. Cons: nested metadata must be modeled explicitly if needed later.

## 4. Consequences & Blast Radius
* **Positive Impact:** Full alignment with `TECHNICAL_SPEC.md` Section 3.0 and `EnterpriseSystemManifestSchema` concepts.
* **Negative Impact / Trade-offs:** `TaxonomyConfigurationSchema` now requires `technology_assets` and expanded `BusinessProcess` fields.
* **Impacted Packages:** `/packages/schemas`

## 5. Spec Synchronization
* [x] `docs/specs/TECHNICAL_SPEC.md` Sections 3.0 and 3.2 reviewed
* [ ] `pnpm sync:specs` executed and verified in Git diff
