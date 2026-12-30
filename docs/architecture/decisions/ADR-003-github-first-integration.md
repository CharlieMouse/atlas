# ADR-003: GitHub-first external integration

- **Status:** Accepted for MVP.
- **Decision owners:** Product, engineering, and security owners.

## Context

Atlas needs identity and delivery connectivity. GitHub is the identity source and delivery boundary for manually added repositories. Only GitHub is planned as an external integration for MVP.

## Accepted decision

GitHub is the sole planned external integration for MVP. Atlas uses GitHub as the identity source and connects only repositories manually added through an authorization process that remains to be designed. GitHub remains authoritative for its identities, repository content, issues/PRs, reviews, releases, and delivery records. Atlas owns the cross-product orchestration and governance records it creates.

## Consequences

- Do not add another external integration without an explicit scope decision.
- Repository access must be explicit, least-privileged, tenant-aware, and revocable.
- Atlas identity mappings and role assignments are not substitutes for GitHub identity or repository permissions.

## Later-confirmed details

Security and engineering owners must confirm GitHub app/authentication model, scopes, installation flow, token handling, webhooks/polling, rate-limit behavior, identity mapping, and repository onboarding. Product owners must confirm required GitHub capabilities and acceptable MVP limitations.
