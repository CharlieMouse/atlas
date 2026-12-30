# ADR-005: GitHub identity and Atlas governance identity

- **Status:** Accepted as a responsibility split; implementation TBD.
- **Decision owners:** Identity, security, and product owners.

## Context

GitHub is the identity source, while Atlas must maintain its own users and orchestration identity for cross-product governance.

## Accepted decision

Use GitHub as the source for external human identity. Atlas maintains an Atlas user/mapping and its own governance roles and orchestration identity needed to coordinate work across products. Atlas roles do not grant GitHub repository permissions; GitHub permissions do not by themselves grant Atlas approval authority. Every action records the relevant human or non-human actor and distinguishes them.

## Consequences

- Identity linking, authorization, deprovisioning, and service identity lifecycle are security-critical.
- A GitHub user identity and an Atlas approval role are separate facts that must both be checked when applicable.
- Automation identity can perform only explicitly authorized non-approval actions.

## Later-confirmed details

Identity and security owners must select authentication, account linking, lifecycle synchronization, role administration, service identity controls, authentication assurance, and recovery procedures. No specific protocol or provisioning standard is selected here.
