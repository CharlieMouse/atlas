# ADR-006: Evidence and auditability

- **Status:** Accepted.
- **Decision owners:** Security, compliance, product, and engineering owners.

## Context

Enterprise operation requires SOC 2 evidence/auditability, risk-tiered controls, data classification, PII/secrets handling, encryption, tenant isolation expectations, provenance, non-repudiation, and evidence of human decisions.

## Accepted decision

Atlas captures attributable, time-ordered evidence for consequential workflow events and decisions. Evidence identifies the actor, action, time, object and version, applicable policy/control version, decision conditions, provenance, and links or integrity references to supporting artifacts. Atlas is authoritative for Atlas workflow and gate records; GitHub is authoritative for GitHub records. Neither source silently overwrites the other.

## Consequences

- Evidence capture is part of a successful transition, not optional telemetry.
- Evidence must be exportable and suitable for audit; tamper-evidence and access controls are required design concerns.
- Retention, immutability technology, cryptographic signing, and SOC 2 mapping details require owner input.

## Later-confirmed details

Compliance and security owners must define SOC 2 scope and mapping, record retention and deletion/legal hold, export format, integrity mechanism, access, evidence sampling, and the approved control catalog.
