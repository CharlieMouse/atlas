# ADR-004: Team-specific delivery repositories

- **Status:** Accepted.
- **Decision owners:** Product and team engineering owners.

## Context

Approved work must become actionable without displacing team ownership or weakening repository-specific controls.

## Accepted decision

Delivery is team-specific within each team's repository. Atlas coordinates the handoff and links the resulting work; it does not make a central Atlas repository the delivery source of truth. Team tools and GitHub retain their established strengths. Atlas may add missing capabilities such as bulk PR review, while preserving per-repository permissions and review provenance.

## Consequences

- Every delivered item has an owning team and repository context.
- Work may split into multiple linked backlog items or repository changes, with relationships preserved.
- Cross-team ownership and multi-repository work need explicit orchestration rather than implicit transfer.

## Later-confirmed details

Product and team owners must define team onboarding, backlog source, repository selection, ownership transfer, work splitting, branching/release practices, and minimum evidence required for a team handoff.
