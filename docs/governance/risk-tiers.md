# Proposed risk-tier framework

## Status and use

This is a proposed starting framework, not an approved production policy. It exists to make risk review explicit while owners determine thresholds. Security, privacy, product, and compliance owners must approve criteria, scoring, tie-breaks, and required reviewers before the tiers govern production decisions.

If data classification is missing, risk is uncertain, or signals conflict, keep the item pending classification and escalate to the designated reviewer. Never silently default to the lowest tier.

## Starting tiers

| Tier | Illustrative profile | Starting control posture |
|---|---|---|
| T1 - Low | Reversible, limited-scope internal improvement; no PII, secrets, sensitive business data, or material external impact identified. | Baseline access, change, evidence, human triage, and operational controls. |
| T2 - Moderate | Material workflow impact; internal confidential data; customer-facing functionality with bounded impact; or meaningful dependencies. | T1 plus documented product/engineering review, validation evidence, owner-confirmed rollback/monitoring, and explicit risk disposition. |
| T3 - High | PII or sensitive data processing; security-relevant behavior; consequential customer/business decisions; broad integration permissions; or high operational impact. | T1/T2 plus security/privacy/risk review, restricted processing/access, stronger test and evidence requirements, and explicit human acceptance conditions. |
| T4 - Critical | Highly sensitive or regulated data, secrets exposure risk, critical infrastructure/platform-wide effects, cross-tenant impact, or plausible severe harm. | Highest scrutiny and restricted progression; require specialist review and formally authorized risk acceptance under approved policy. |

These examples are prompts for review, not exhaustive classifications or legal conclusions.

## Data and impact considerations

Assess data sensitivity (including PII, secrets, and regulated or confidential information), number and type of affected users/tenants, privilege and blast radius, reversibility, financial/operational impact, security exposure, external commitments, AI processing and provenance, and deployment criticality.

An idea involving PII is at least a T3 candidate until the privacy/security owner confirms handling and classification. An idea involving credentials/secrets, cross-tenant access, or potentially platform-wide compromise is a T4 candidate. High impact or uncertainty can raise a tier even when data is not sensitive. A lower tier requires documented rationale and authorized review.

## Decisions required before operational use

- **Security and privacy:** classification taxonomy, PII/secret definitions, thresholds, and handling requirements.
- **Risk/compliance:** impact model, tier assignment authority, framework mapping, exception and risk acceptance rules.
- **Product and engineering:** required gates, tests, and release controls per tier.
- **Operations:** criticality definitions, monitoring, incident escalation, and recovery requirements.
- **Governance owner:** reassessment triggers, review frequency, tier changes, and appeal path.

Tier changes must be versioned, attributed, justified, and must re-evaluate affected gates and evidence. Lowering a tier does not erase controls or decisions already required.
