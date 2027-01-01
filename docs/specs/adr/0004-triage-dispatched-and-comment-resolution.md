# [ADR-0004] Triage DISPATCHED State and Comment Resolution Flag

* **Date:** 2026-12-04
* **Status:** Accepted
* **Context/Trigger:** Implementing Subsystem C ("The PR-Style Triage Application") in `/services/intake-engine` and `/apps/spark`.
* **Deciders:** Atlas Architecture Team

---

## 1. Context & Problem Statement
Subsystem C of `docs/specs/TECHNICAL_SPEC.md` specifies the triage decision state machine `DRAFT -> IN_REVIEW -> APPROVED -> DISPATCHED` (with `CHANGES_REQUESTED` loop) and the invariant that `APPROVED` requires zero unresolved comment threads. However, `TriageStatusSchema` in `@atlas/schemas` omitted `DISPATCHED` and `TriageCommentSchema` omitted `resolved`.

## 2. Decision Outcome
Chosen option: **Add `"DISPATCHED"` to `TriageStatusSchema` and `resolved: z.boolean().default(false)` to `TriageCommentSchema` in `packages/schemas/src/triage.ts`**

### Rationale
Adding `resolved` with `.default(false)` is backwards-compatible with existing comment fixtures while enabling `TriageRecordSchema` to validate thread resolution state directly. Adding `DISPATCHED` aligns `TriageStatusSchema` with Subsystem C.

## 3. Considered Alternatives
* **Option A (Maintain separate wrapper types in `intake-engine`):** Pros: leaves `@atlas/schemas` untouched. Cons: duplicates schema definitions and drifts from `TriageRecordSchema`.
* **Option B (Update `@atlas/schemas` directly):** Pros: single source of truth shared between `intake-engine` and `spark`. Cons: requires ADR per repository policy.

## 4. Consequences & Blast Radius
* **Positive Impact:** Full type and runtime validation alignment between `TriageRecordSchema`, `triage-engine.ts`, and Spark UI.
* **Negative Impact / Trade-offs:** None; `resolved` defaults to `false`.
* **Impacted Packages:** `/packages/schemas`, `/services/intake-engine`, `/apps/spark`.

## 5. Spec Synchronization
* [x] `docs/specs/TECHNICAL_SPEC.md` Section 3.4 and Subsystem C reviewed
* [ ] `pnpm sync:specs` executed and verified in Git diff
