# GitHub management skill

Use this skill for repository onboarding, identity/delivery coordination, or GitHub record management.

- GitHub is the only external integration planned for MVP. Keep requests within confirmed product scope.
- Treat GitHub as the identity source and authoritative source for its repositories, issues, PRs, reviews, releases, and delivery events.
- Connect only explicitly authorized, manually added repositories. Confirm owner, tenant/team context, intended operations, and minimum required permissions before changing access.
- Never assume Atlas roles grant GitHub permissions or vice versa. Preserve the actor identity and authorization basis for changes.
- Do not expose or persist tokens, secrets, or unnecessary personal data in issues, PRs, logs, or documentation.
- Preserve repository-specific workflows and review provenance. Bulk PR assistance must not impersonate reviewers or approve human gates.
- Link GitHub artifacts to the Atlas idea/team backlog item; do not copy them as competing authoritative records.
- If permissions, identity mapping, installation model, or repository ownership are unresolved, mark **TBD** and ask the responsible security/engineering owner through the approved process.
