# Atlas product vision

## Purpose

Atlas is an enterprise platform for carrying business ideas through governed assessment, human decisions, team-owned product backlogs, delivery, deployment, and monitoring. It connects business intent to shipped and operated software while keeping accountable people in control of approval gates and preserving evidence of how decisions were made.

Atlas complements GitHub and team tools rather than replacing their strengths. It adds cross-product orchestration and governance where existing tools do not provide the needed experience, including a coordinated intake-to-production journey and bulk pull request review.

## Users and jobs

| User | Job to be done |
|---|---|
| Business submitter | Submit an idea, understand its status, and respond to clarification requests. |
| Analyst or product manager | Assess opportunities, refine requirements, and prepare items for human triage. |
| Human approver | Make an accountable, evidence-backed decision at an assigned gate. |
| Team product owner | Accept approved work into the correct team's backlog and prioritize it. |
| Delivery team | Plan, implement, review, release, deploy, and operate work in the team's repository. |
| Risk, security, and compliance reviewer | Define applicable controls, inspect evidence, and investigate exceptions. |
| Atlas administrator | Manage users, roles, tenant configuration, integrations, and operational health. |

## Jobs and lifecycle

Atlas should let users capture ideas with enough context to assess them; use AI to analyze, summarize, identify gaps, and perform heavy processing; route decisions to authorized humans; convert accepted ideas to team-owned backlog items; coordinate development and GitHub delivery; and retain deployment and monitoring evidence.

The canonical journey is:

1. Submit and acknowledge an idea.
2. Validate completeness and classify initial risk.
3. Produce an AI-assisted assessment with sources and uncertainty.
4. Triage, request changes, defer, reject, or advance through human gates.
5. Refine an approved idea into one or more team backlog items.
6. Plan and implement changes in the appropriate team repository.
7. Review, release, deploy, and monitor the result.
8. Close the journey with links, outcomes, and retained evidence.

The detailed state model and acceptance criteria are in [Idea to production](../workflows/idea-to-production.md). Human authority is defined in [Human gates](../governance/human-gates.md).

## MVP scope

The MVP is one complete, auditable journey from a business-submitted idea to deployment and monitoring, initially supporting approximately 200 ideas per month. It includes:

- Idea intake, status visibility, clarification, notifications, and traceable records.
- AI-assisted analysis that cannot approve or bypass human gates.
- Risk-tiered controls, role-authorized human decisions, approval conditions, and evidence capture.
- Team-specific backlog and delivery ownership in each team's repository.
- GitHub as the only planned external integration for MVP, including identity source and delivery boundary for manually added repositories.
- Release/deployment coordination and links to monitoring outcomes.
- Atlas identity and orchestration records for cross-product governance.
- Email and in-product Atlas notifications.

The MVP proves the end-to-end journey, not a complete enterprise control catalog or every possible development workflow. Volume is a planning input, not a performance guarantee.

## Out of scope for the initial MVP

- External integrations other than GitHub.
- Automatically approving human gates, including by AI or service identity.
- Replacing GitHub or team repositories as the delivery source of truth.
- A universal, fully populated 2,000-control matrix; its authoring, maintenance, and applicability model remain to be confirmed.
- Prescribing a cloud provider, deployment topology, programming language, or production SLO before technical owners confirm them.
- General-purpose workflow automation unrelated to the idea-to-production journey.
- A commitment to support a particular regulated-industry certification or data residency region before requirements are confirmed.

## Success measures

Targets and instrumentation are TBD and require product, engineering, security, and operations owners to agree.

| Category | Candidate measure |
|---|---|
| Outcome KPI | Ideas completing the journey; median time from submission to decision and deployment; accepted-work adoption by teams. |
| Quality KPI | Completeness of requirements and evidence; rework rate; deployment success and monitoring coverage. |
| Experience KPI | Submitter and approver task completion, time to respond, and notification usefulness. |
| Throughput KPI | Monthly intake and stage throughput, including the planning baseline of approximately 200 ideas/month. |
| Risk KRI | Human-gate bypass attempts, overdue or invalid approvals, unresolved high-risk findings, and control exceptions. |
| Security KRI | PII/secrets incidents, access-control violations, audit-evidence gaps, and tenant-isolation findings. |
| Reliability KRI | Journey interruption, notification failure, integration failure, recovery time, and evidence-capture failure. |

## Open decisions

These are deliberately not settled by the product brief:

- **Product and architecture owners:** deployment topology, tenancy model, availability objectives, recovery objectives, and supported regions.
- **Product, security, and privacy owners:** data classification taxonomy, PII handling rules, retention periods, deletion/legal-hold behavior, and approved AI data processing boundaries.
- **Security and compliance owners:** risk-tier thresholds, control catalog ownership, SOC 2 trust-services criteria in scope, evidence sampling, and audit-export requirements.
- **Product and team owners:** backlog/ticket model, team onboarding and repository authorization, supported release/deployment signals, and escalation behavior.
- **Identity and security owners:** Atlas authentication and authorization design, GitHub identity mapping, provisioning/deprovisioning, and service identity lifecycle.
- **Product and operations owners:** notification channels and preferences, service objectives, incident ownership, and monitoring integrations.
- **Product owner:** KPI/KRI definitions, baselines, targets, and what constitutes MVP completion beyond the acceptance criteria.

Record confirmed decisions as ADRs and keep unresolved details explicitly TBD with an owner and required input.
