# **Atlas: Software Factory — Technical Specification & Implementation Architecture**

# **1\. Executive Summary & Vision**

The modern enterprise ecosystem is characterized by fragmented technical assets: legacy databases, standalone web services, distributed SaaS integrations, and business-critical spreadsheets operating outside formal change management controls. Within this landscape, **Atlas** operates as an end-to-end autonomous engineering and governance umbrella platform comprising four interconnected core pillars:

* **Atlas Software Factory:** Specialized intake, conversational interrogation, enterprise capability matching, triage, and handoff engine compressing the gap between raw business intent and executable engineering artifacts.  
* **Atlas Loom (Agent Hub):** Centralized repository providing shared deterministic plugins, skills, tools, and standardized MCP/CLI interfaces for autonomous coding agents.  
* **Atlas PR Reviewer:** Context-aware triage and review system delivering automated visual architectural overlays, AST-level contract diffs, and blast-radius mapping on generated pull requests.  
* **Atlas Pulse (DevOps Insights):** Comprehensive observability, telemetry aggregation, cloud hosting cost attribution, security/vulnerability scanning, and AI code generation drift analysis.

Together, these subsystems form a unified lifecycle where intent is compiled into code, executed via governed toolchains, verified against architectural models, and continuously optimized through live production telemetry.

```
                      ┌────────────────────────────────────────────────────────┐
                      │               Atlas Umbrella Platform                  │
                      └───────────────────────────┬────────────────────────────┘
                                                  │
         ┌─────────────────────────┬──────────────┴────────────┬─────────────────────────┐
         ▼                         ▼                           ▼                         ▼
┌──────────────────┐      ┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐

│ Software Factory │      │ Loom (Agent Hub) │       │PR Reviewer(Prism)│       │Pulse (DevOps Ins)│
│ • Intake & Spec  │─────▶│ • Deterministic  │──────▶│ • AST Arch Diffs │◀──────│ • DORA & Cost    │
│ • Matching & PR  │      │   Tool Plugins   │       │ • Blast Radius   │       │ • Security Scans │
│ • Dispatch Engine│      │ • SKILL.md Docs  │       │ • Visual Triage  │       │ • Defect Loops   │
└────────┬─────────┘      └────────┬─────────┘       └────────┬─────────┘       └────────┬─────────┘
         │                         │                          │                          │
         │                         ▼                          │                          │
         │                ┌──────────────────┐                │                          │
         └───────────────▶│ Coding Agents    │────────────────┘                          │
                          │ (Claude/Copilot) │                                           │
                          └────────┬─────────┘                                           │
                                   │ CI/CD Deployment Telemetry                          │
                                   └─────────────────────────────────────────────────────┘
```

Rather than treating requirement intake as an unstructured ticketing process, the Software Factory operates as an automated compilation pipeline:

* **Structured Requirement Extraction:** Raw ideas are interactively refined into deterministic domain primitives with strict Given/When/Then acceptance criteria.  
* **Deterministic Asset Discovery:** High-dimensional semantic vectors and lexical metadata indexes search across approximately 100 heterogeneous enterprise applications (ranging from multi-tenant cloud platforms to air-gapped Access databases and VBA-enabled workbooks) to prevent duplicative development.  
* **Human-in-the-Loop Governance:** Product Owners (POs) review proposed system impacts through a Pull-Request-style interface featuring inline commentary, automated blast-radius calculations, and extension vs. greenfield recommendations.  
* **Target Developer Agent Ecosystem:** The terminal output is a structured baseline designed for consumption by autonomous implementation agents, specifically **Anthropic Claude (via Claude Code / Workbench)** and **GitHub Copilot Workspace Agents**. Downstream issues contain schema-compliant requirements, dependency graphs, target file paths, and test definitions ready for autonomous synthesis.

---

# **2\. Core Architecture & Workflow Pipeline**

The Software Factory architecture operates across five sequential stages, using explicit state boundaries to guarantee data completeness before handoff.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                 Software Factory Engine                                │
├───────────────────┬───────────────────┬──────────────────┬─────────────────┬───────────┤
│ 1. INTAKE         │ 2. INTERROGATION  │ 3. MATCHING      │ 4. TRIAGE       │ 5.HANDOFF │
├───────────────────┼───────────────────┼──────────────────┼─────────────────┼───────────┤
│ • Unstructured    │ • Persona Prompt  │ • Hybrid Search  │ • PR Review UI  │ • JSON    │
│   Idea Input      │ • Dynamic Missing │ • Contract Diffs │ • Blast-Radius  │   Payload │
│ • Stakeholder Context  Field Probing  │ • Extend vs      │   Visualization │ • Webhook │
│ • Initial Domain  │ • Gherkin Matrix  │   Greenfield     │ • Inline Schema │ • Issue   │
│   Taxonomy        │ • Completeness >85│ • Impact Scoring │   Modifications │   Routing │
└───────────────────┴───────────────────┴──────────────────┴─────────────────┴───────────┘
```

## **Stage 1: Business Idea & Requirement Ingestion**

Business stakeholders supply initial intent through a conversational web interface, a system-level API hook, or an asynchronous document upload. The ingestion layer normalizes the input, extracts domain entity tokens, tags stakeholder credentials, and creates a raw session thread within the intake store.

## **Stage 2: AI-Driven Interactive Interrogation**

The raw intent enters an autonomous interrogation loop driven by Anthropic Claude 3.5 Sonnet. The model evaluates incoming requirements against a strict information-completeness metric.

* Identifies ambiguities, implicit dependencies, missing actor roles, unstated non-functional requirements (NFRs), and undefined error boundaries.  
* Iteratively generates probing, domain-specific questions to extract necessary parameters.  
* Compiles the conversation into a validated `StructuredRequirementSpec`, translating functional boundaries into Gherkin-compliant (`Given/When/Then`) acceptance tests.

## **Stage 3: Enterprise Capability Matching Engine**

Once the requirement is compiled, the system queries the **Heterogeneous Enterprise Capability Registry**.

* **Vector Indexing:** Generates semantic embeddings of the functional requirements and matches them against chunked capability embeddings across \~100 enterprise systems.  
* **Lexical & Schema Matching:** Evaluates data entity overlapping via BM25 lexical search against registered database column catalogs, API endpoint routes, and Excel cell mappings.  
* **Classification Decision:** Employs an algorithmic decision matrix to score whether the feature should be added to an existing system (Extension) or routed to an isolated repository (Greenfield).

## **Stage 4: Product Owner Triage & Collaborative Review**

The compiled requirement, along with its capability match reports and suggested target applications, is rendered in a Pull-Request-style Review Interface.

* **Diff Visualizer:** Displays the delta between the requested capability and the existing target application schemas.  
* **Inline Commenting:** Enables POs and Enterprise Architects to mark up acceptance criteria, reject specific functional branches, or force-reroute the assigned target system.  
* **Governance Gate:** Enforces compliance checks (e.g., InfoSec data classification, SOX impact, GDPR implications) prior to downstream dispatch.

## **Stage 5: Downstream Target Dispatch & Handoff**

Upon PO sign-off, the engine packages the handoff payload and calls downstream APIs:

* Formats GitHub / Azure DevOps issues using machine-readable markdown and embedded JSON frontmatter.  
* Attaches the complete context payload: targeted repository, file paths, existing function signatures, Gherkin scenarios, and runtime bounds.  
* Triggers agent runners (e.g., GitHub Copilot coding agent, Claude Code task runner) via repository webhooks to initiate code branch creation, automated test generation, and pull request drafting.

---

# **3\. Data Contracts & Schemas**

The following JSON Schemas dictate all internal bus traffic, persistent store entities, and validation gates across the Software Factory.

## **3.0. Dynamic Enterprise Domain & Capability Taxonomy Model**

Enterprise organizations cannot be accurately represented via static, hardcoded enumerations. Real-world operating structures evolve rapidly through reorgs, cross-functional initiatives, and matrixed ownership. Consequently, organizational entities within Atlas—including Lines of Business (LOBs), Departments, Teams, and Roles—are defined as dynamic, runtime configuration entities stored within a graph-relational model rather than compile-time enums.

* **Many-to-Many Process Ownership:** Business processes frequently span departmental silos. In Atlas, an operational business process (e.g., Collateral Margin Call Settlement) can be co-owned across multiple teams (e.g., Trading Operations, Collateral Management, Credit Risk) spanning disparate departments.  
* **Polymorphic Technology Asset Assistance:** A single technology asset—whether a cloud microservice, legacy database, API gateway, or mission-critical Excel workbook—can simultaneously assist multiple operational processes and serve dozens of distinct teams across lines of business.  
* **Multi-Domain Governance Role Bindings:** Individuals are not restricted to monolithic roles. A single engineer or manager can concurrently hold distinct responsibilities across multiple systems and domains, such as acting as *Process Owner* for intraday settlement, *Product Owner* for risk analytics, *Tech Lead* for an API gateway, and *Change Authority* on Tier 1 regulatory pipelines.  
* **Strict Core Contracts with Extensible Tagging:** To reconcile governance rigor with real-world enterprise velocity, entities enforce strict typing on core architectural invariants (governing routing, blast-radius calculation, compliance, and security posture) while providing an open-ended `tags` dictionary for arbitrary operational metadata, preventing continuous schema churn.  
* **Zero-Downtime Dynamic Mutation:** Atlas Spark exposes a dedicated Taxonomy Configuration Management UI backed by authenticated RESTful CRUD APIs (`/api/v1/taxonomy/*`). Administrators and domain architects can register new teams, deprecate legacy capabilities, reassign process boundaries, and update governance matrices on the fly without triggering codebase rebuilds or service redeployments.

### **Taxonomy Configuration JSON Schema**

```
{"$schema": "https://json-schema.org/draft/2020-12/schema","$id": "https://atlas.enterprise/schemas/TaxonomyConfiguration.json","title": "TaxonomyConfiguration","type": "object","required": ["version","lines_of_business","departments","teams","processes","capabilities","technology_assets","role_assignments"],"properties": {"version": { "type": "string" },"updated_at": { "type": "string", "format": "date-time" },"lines_of_business": { "type": "array", "items": { "type": "object", "required": ["lob_id","name","code"], "properties": { "lob_id": { "type": "string" }, "name": { "type": "string" }, "code": { "type": "string" } } } },"departments": { "type": "array", "items": { "$ref": "#/$defs/DepartmentNode" } },"teams": { "type": "array", "items": { "$ref": "#/$defs/TeamNode" } },"processes": { "type": "array", "items": { "$ref": "#/$defs/BusinessProcess" } },"capabilities": { "type": "array", "items": { "$ref": "#/$defs/BusinessCapability" } },"technology_assets": { "type": "array", "items": { "$ref": "#/$defs/TechnologyAsset" } },"role_assignments": { "type": "array", "items": { "$ref": "#/$defs/GovernanceRoleAssignment" } }},"$defs": {"DepartmentNode": { "type": "object", "required": ["department_id","lob_id","name","cost_center"], "properties": { "department_id": { "type": "string" }, "lob_id": { "type": "string" }, "name": { "type": "string" }, "cost_center": { "type": "string" }, "parent_department_id": { "type": ["string","null"] } } },"TeamNode": { "type": "object", "required": ["team_id","department_id","name","lead_email"], "properties": { "team_id": { "type": "string" }, "department_id": { "type": "string" }, "name": { "type": "string" }, "lead_email": { "type": "string", "format": "email" }, "slack_channel": { "type": "string" } } },"BusinessProcess": { "type": "object", "required": ["process_id","name","description","criticality","owning_team_ids","department_ids","primary_capability_id","assisted_by_system_ids","process_owner_email","change_authority_email","tags"], "properties": { "process_id": { "type": "string" }, "name": { "type": "string" }, "description": { "type": "string" }, "criticality": { "type": "string", "enum": ["TIER_1","TIER_2","TIER_3","TIER_4"] }, "owning_team_ids": { "type": "array", "items": { "type": "string" } }, "department_ids": { "type": "array", "items": { "type": "string" } }, "primary_capability_id": { "type": "string" }, "assisted_by_system_ids": { "type": "array", "items": { "type": "string" } }, "process_owner_email": { "type": "string", "format": "email" }, "change_authority_email": { "type": "string", "format": "email" }, "tags": { "type": "object", "additionalProperties": { "type": ["string","number","boolean"] } } } },"BusinessCapability": { "type": "object", "required": ["capability_id","name","domain_tag","process_ids","supporting_system_ids"], "properties": { "capability_id": { "type": "string" }, "name": { "type": "string" }, "domain_tag": { "type": "string" }, "process_ids": { "type": "array", "items": { "type": "string" } }, "supporting_system_ids": { "type": "array", "items": { "type": "string" } } } },"TechnologyAsset": { "type": "object", "required": ["asset_id","name","description","asset_type","owner_team_id","lead_email","governance_tier","runtime_stack","location","business_criticality","data_sensitivity","security_scan_status","supported_process_ids","supported_team_ids","tags"], "properties": { "asset_id": { "type": "string" }, "name": { "type": "string" }, "description": { "type": "string" }, "asset_type": { "type": "string", "enum": ["web_service","api_gateway","legacy_database","excel_model","event_stream","batch_job"] }, "owner_team_id": { "type": "string" }, "lead_email": { "type": "string", "format": "email" }, "governance_tier": { "type": "string", "enum": ["TIER_1","TIER_2","TIER_3","TIER_4"] }, "runtime_stack": { "type": "object", "required": ["primary_language"], "properties": { "primary_language": { "type": "string" }, "frameworks": { "type": "array", "items": { "type": "string" } }, "database_engine": { "type": "string" } } }, "location": { "type": "object", "required": ["repository_type","uri","default_branch"], "properties": { "repository_type": { "type": "string", "enum": ["github","ado","network_share","db_instance"] }, "uri": { "type": "string" }, "default_branch": { "type": "string" }, "root_directory": { "type": "string" } } }, "business_criticality": { "type": "string", "enum": ["MISSION_CRITICAL","BUSINESS_CRITICAL","OPERATIONAL","ADMINISTRATIVE"] }, "data_sensitivity": { "type": "string", "enum": ["PUBLIC","INTERNAL","CONFIDENTIAL","RESTRICTED"] }, "rpo_hours": { "type": "number" }, "rto_hours": { "type": "number" }, "security_scan_status": { "type": "object", "required": ["last_scanned_at","cve_count_high","posture"], "properties": { "last_scanned_at": { "type": "string", "format": "date-time" }, "cve_count_high": { "type": "integer" }, "posture": { "type": "string", "enum": ["COMPLIANT","WARNING","NON_COMPLIANT"] } } }, "supported_process_ids": { "type": "array", "items": { "type": "string" } }, "supported_team_ids": { "type": "array", "items": { "type": "string" } }, "tags": { "type": "object", "additionalProperties": { "type": ["string","number","boolean"] } } } },"GovernanceRoleAssignment": { "type": "object", "required": ["assignment_id","user_email","role_type","scope_type","scope_id"], "properties": { "assignment_id": { "type": "string" }, "user_email": { "type": "string", "format": "email" }, "role_type": { "type": "string", "enum": ["PROCESS_OWNER","PRODUCT_OWNER","TECH_LEAD","CHANGE_AUTHORITY","SECURITY_OFFICER"] }, "scope_type": { "type": "string", "enum": ["PROCESS","SYSTEM","CAPABILITY","DOMAIN","TEAM"] }, "scope_id": { "type": "string" }, "granted_at": { "type": "string", "format": "date-time" } } }}}
```

### **TypeScript Type Definitions**

```ts
export type GovernanceRole = 'PROCESS_OWNER' | 'PRODUCT_OWNER' | 'TECH_LEAD' | 'CHANGE_AUTHORITY' | 'SECURITY_OFFICER';
export type ScopeType = 'PROCESS' | 'SYSTEM' | 'CAPABILITY' | 'DOMAIN' | 'TEAM';
export type TierCriticality = 'TIER_1' | 'TIER_2' | 'TIER_3' | 'TIER_4';
export type AssetType = 'web_service' | 'api_gateway' | 'legacy_database' | 'excel_model' | 'event_stream' | 'batch_job';
export type BusinessCriticality = 'MISSION_CRITICAL' | 'BUSINESS_CRITICAL' | 'OPERATIONAL' | 'ADMINISTRATIVE';
export type DataSensitivity = 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED';
export type SecurityPosture = 'COMPLIANT' | 'WARNING' | 'NON_COMPLIANT';
export type TagValue = string | number | boolean;
export type DynamicTags = Record<string, TagValue>;

export interface DepartmentNode {
  department_id: string;
  lob_id: string;
  name: string;
  cost_center: string;
  parent_department_id?: string | null;
}

export interface TeamNode {
  team_id: string;
  department_id: string;
  name: string;
  lead_email: string;
  slack_channel?: string;
}

export interface BusinessProcess {
  process_id: string;
  name: string;
  description: string;
  criticality: TierCriticality;
  owning_team_ids: string[];
  department_ids: string[];
  primary_capability_id: string;
  assisted_by_system_ids: string[];
  process_owner_email: string;
  change_authority_email: string;
  tags: DynamicTags;
}

export interface BusinessCapability {
  capability_id: string;
  name: string;
  domain_tag: string;
  process_ids: string[];
  supporting_system_ids: string[];
}

export interface TechnologyAsset {
  asset_id: string;
  name: string;
  description: string;
  asset_type: AssetType;
  owner_team_id: string;
  lead_email: string;
  governance_tier: TierCriticality;
  runtime_stack: {
    primary_language: string;
    frameworks?: string[];
    database_engine?: string;
  };
  location: {
    repository_type: 'github' | 'ado' | 'network_share' | 'db_instance';
    uri: string;
    default_branch: string;
    root_directory?: string;
  };
  business_criticality: BusinessCriticality;
  data_sensitivity: DataSensitivity;
  rpo_hours?: number;
  rto_hours?: number;
  security_scan_status: {
    last_scanned_at: string;
    cve_count_high: number;
    posture: SecurityPosture;
  };
  supported_process_ids: string[];
  supported_team_ids: string[];
  tags: DynamicTags;
}

export interface GovernanceRoleAssignment {
  assignment_id: string;
  user_email: string;
  role_type: GovernanceRole;
  scope_type: ScopeType;
  scope_id: string;
  granted_at: string;
}

export interface TaxonomyConfiguration {
  version: string;
  updated_at?: string;
  lines_of_business: Array<{ lob_id: string; name: string; code: string }>;
  departments: DepartmentNode[];
  teams: TeamNode[];
  processes: BusinessProcess[];
  capabilities: BusinessCapability[];
  technology_assets: TechnologyAsset[];
  role_assignments: GovernanceRoleAssignment[];
}
```

## **3.1. Idea Intake & Structured Requirement Schemas**

```
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://atlas.enterprise/schemas/IdeaIntakeRequest.json",
  "title": "IdeaIntakeRequest",
  "type": "object",
  "required": ["intake_id", "submitter", "raw_description", "business_unit"],
  "properties": {
    "intake_id": { "type": "string", "format": "uuid" },
    "submitter": {
      "type": "object",
      "required": ["email", "name", "role"],
      "properties": {
        "email": { "type": "string", "format": "email" },
        "name": { "type": "string" },
        "role": { "type": "string" }
      }
    },
    "business_unit": { 
      "type": "string", 
      "enum": ["Trading", "Risk", "Operations", "Finance", "Compliance", "Sales"] 
    },
    "raw_description": { "type": "string", "minLength": 20 },
    "urgency": { 
      "type": "string", 
      "enum": ["Low", "Medium", "High", "Critical"], 
      "default": "Medium" 
    }
  }
}
```

```
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://atlas.enterprise/schemas/StructuredRequirementSpec.json",
  "title": "StructuredRequirementSpec",
  "type": "object",
  "required": [
    "spec_id", 
    "intake_id", 
    "title", 
    "domain", 
    "actors", 
    "functional_requirements", 
    "acceptance_criteria", 
    "non_functional_requirements", 
    "completeness_score"
  ],
  "properties": {
    "spec_id": { "type": "string", "format": "uuid" },
    "intake_id": { "type": "string", "format": "uuid" },
    "title": { "type": "string", "maxLength": 120 },
    "domain": { "type": "string" },
    "actors": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["role", "permissions"],
        "properties": {
          "role": { "type": "string" },
          "permissions": { "type": "array", "items": { "type": "string" } }
        }
      }
    },
    "functional_requirements": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "description", "input_data", "output_data"],
        "properties": {
          "id": { "type": "string" },
          "description": { "type": "string" },
          "input_data": { "type": "object" },
          "output_data": { "type": "object" }
        }
      }
    },
    "acceptance_criteria": {
      "type": "array",
      "description": "Deterministic Gherkin syntax blocks",
      "items": {
        "type": "object",
        "required": ["scenario_id", "title", "given", "when", "then"],
        "properties": {
          "scenario_id": { "type": "string" },
          "title": { "type": "string" },
          "given": { "type": "array", "items": { "type": "string" } },
          "when": { "type": "array", "items": { "type": "string" } },
          "then": { "type": "array", "items": { "type": "string" } }
        }
      }
    },
    "non_functional_requirements": {
      "type": "object",
      "required": ["latency_sla_ms", "security_classification", "availability_target"],
      "properties": {
        "latency_sla_ms": { "type": "integer" },
        "security_classification": { 
          "type": "string", 
          "enum": ["Public", "Internal", "Confidential", "Restricted"] 
        },
        "availability_target": { "type": "number", "minimum": 90.0, "maximum": 99.999 }
      }
    },
    "completeness_score": { "type": "number", "minimum": 0.0, "maximum": 1.0 }
  }
}
```

## **3.2. Enterprise System Manifest Schema**

```
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://atlas.enterprise/schemas/EnterpriseSystemManifest.json",
  "title": "EnterpriseSystemManifest",
  "type": "object",
  "required": [
    "system_id",
    "name",
    "description",
    "system_type",
    "owner_team_id",
    "lead_email",
    "governance_tier",
    "runtime_stack",
    "location",
    "business_criticality",
    "data_sensitivity",
    "security_scan_status",
    "capabilities",
    "supported_process_ids",
    "supported_team_ids",
    "tags"
  ],
  "properties": {
    "system_id": { "type": "string" },
    "name": { "type": "string" },
    "description": { "type": "string" },
    "system_type": {
      "type": "string",
      "enum": ["web_service", "api_gateway", "legacy_database", "excel_model", "event_stream", "batch_job"]
    },
    "owner_team_id": { "type": "string" },
    "lead_email": { "type": "string", "format": "email" },
    "governance_tier": { "type": "string", "enum": ["TIER_1", "TIER_2", "TIER_3", "TIER_4"] },
    "runtime_stack": {
      "type": "object",
      "required": ["primary_language"],
      "properties": {
        "primary_language": { "type": "string" },
        "frameworks": { "type": "array", "items": { "type": "string" } },
        "database_engine": { "type": "string" }
      }
    },
    "location": {
      "type": "object",
      "required": ["repository_type", "uri", "default_branch"],
      "properties": {
        "repository_type": { "type": "string", "enum": ["github", "ado", "network_share", "db_instance"] },
        "uri": { "type": "string" },
        "default_branch": { "type": "string" },
        "root_directory": { "type": "string" }
      }
    },
    "business_criticality": {
      "type": "string",
      "enum": ["MISSION_CRITICAL", "BUSINESS_CRITICAL", "OPERATIONAL", "ADMINISTRATIVE"]
    },
    "data_sensitivity": {
      "type": "string",
      "enum": ["PUBLIC", "INTERNAL", "CONFIDENTIAL", "RESTRICTED"]
    },
    "rpo_hours": { "type": "number" },
    "rto_hours": { "type": "number" },
    "security_scan_status": {
      "type": "object",
      "required": ["last_scanned_at", "cve_count_high", "posture"],
      "properties": {
        "last_scanned_at": { "type": "string", "format": "date-time" },
        "cve_count_high": { "type": "integer" },
        "posture": { "type": "string", "enum": ["COMPLIANT", "WARNING", "NON_COMPLIANT"] }
      }
    },
    "capabilities": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["capability_id", "domain_tag", "description", "semantic_keywords"],
        "properties": {
          "capability_id": { "type": "string" },
          "domain_tag": { "type": "string" },
          "description": { "type": "string" },
          "semantic_keywords": { "type": "array", "items": { "type": "string" } }
        }
      }
    },
    "data_contracts": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["contract_type", "definition_location"],
        "properties": {
          "contract_type": { "type": "string", "enum": ["OpenAPI", "Protobuf", "JSONSchema", "SQLDDL", "ExcelRangeMap"] },
          "definition_location": { "type": "string" },
          "entities_handled": { "type": "array", "items": { "type": "string" } }
        }
      }
    },
    "supported_process_ids": { "type": "array", "items": { "type": "string" } },
    "supported_team_ids": { "type": "array", "items": { "type": "string" } },
    "tags": {
      "type": "object",
      "additionalProperties": { "type": ["string", "number", "boolean"] }
    }
  }
}
```

## **3.3. Capability Matching Result Schema**

```
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://atlas.enterprise/schemas/CapabilityMatchResult.json",
  "title": "CapabilityMatchResult",
  "type": "object",
  "required": [
    "match_id", 
    "spec_id", 
    "suggested_action", 
    "confidence_score", 
    "impacted_systems", 
    "rationale"
  ],
  "properties": {
    "match_id": { "type": "string", "format": "uuid" },
    "spec_id": { "type": "string", "format": "uuid" },
    "suggested_action": { "type": "string", "enum": ["EXTEND", "GREENFIELD", "HYBRID_INTEGRATION"] },
    "confidence_score": { "type": "number", "minimum": 0.0, "maximum": 1.0 },
    "impacted_systems": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["system_id", "relevance_score", "matched_capabilities", "modification_scope"],
        "properties": {
          "system_id": { "type": "string" },
          "relevance_score": { "type": "number", "minimum": 0.0, "maximum": 1.0 },
          "matched_capabilities": { "type": "array", "items": { "type": "string" } },
          "modification_scope": { "type": "string", "enum": ["DATABASE_MIGRATION", "API_ENDPOINT", "UI_COMPONENT", "BUSINESS_LOGIC"] },
          "risk_level": { "type": "string", "enum": ["LOW", "MEDIUM", "HIGH", "CRITICAL"] }
        }
      }
    },
    "rationale": { "type": "string" }
  }
}
```

## **3.4. Triage Record & Handoff Schemas**

```
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://atlas.enterprise/schemas/TriageRecord.json",
  "title": "TriageRecord",
  "type": "object",
  "required": ["triage_id", "spec_id", "status", "assigned_po", "action_confirmed"],
  "properties": {
    "triage_id": { "type": "string", "format": "uuid" },
    "spec_id": { "type": "string", "format": "uuid" },
    "status": { 
      "type": "string", 
      "enum": ["DRAFT", "IN_REVIEW", "CHANGES_REQUESTED", "APPROVED", "REJECTED", "DEFERRED"] 
    },
    "assigned_po": { "type": "string", "format": "email" },
    "action_confirmed": { "type": "string", "enum": ["EXTEND", "GREENFIELD", "HYBRID_INTEGRATION"] },
    "overridden_by_user": { "type": "boolean", "default": false },
    "comments": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["comment_id", "author", "timestamp", "path", "text"],
        "properties": {
          "comment_id": { "type": "string" },
          "author": { "type": "string" },
          "timestamp": { "type": "string", "format": "date-time" },
          "path": { "type": "string", "description": "JSONPointer to field under review" },
          "text": { "type": "string" }
        }
      }
    }
  }
}
```

```
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://atlas.enterprise/schemas/HandoffPayload.json",
  "title": "HandoffPayload",
  "type": "object",
  "required": [
    "handoff_id", 
    "target_repository", 
    "issue_title", 
    "issue_body", 
    "structured_labels", 
    "target_branch", 
    "agent_context"
  ],
  "properties": {
    "handoff_id": { "type": "string", "format": "uuid" },
    "target_repository": {
      "type": "object",
      "required": ["owner", "repo_name", "provider"],
      "properties": {
        "owner": { "type": "string" },
        "repo_name": { "type": "string" },
        "provider": { "type": "string", "enum": ["github", "ado"] }
      }
    },
    "issue_title": { "type": "string" },
    "issue_body": { "type": "string", "description": "Machine-readable Markdown with embedded metadata" },
    "structured_labels": { "type": "array", "items": { "type": "string" } },
    "target_branch": { "type": "string", "default": "main" },
    "agent_context": {
      "type": "object",
      "required": ["spec_id", "action", "acceptance_criteria", "file_context_hints"],
      "properties": {
        "spec_id": { "type": "string" },
        "action": { "type": "string" },
        "acceptance_criteria": { "type": "array", "items": { "type": "object" } },
        "file_context_hints": { "type": "array", "items": { "type": "string" } }
      }
    }
  }
}
```

---

# **4\. Subsystem Breakdown & Implementation Guide**

## **Subsystem A: The Conversational Interrogator**

The Conversational Interrogator uses an automated stateful loop that prevents incomplete specifications from moving forward to engineering agents.

```
       User Input (INITIAL)
           │
           ▼
┌──────────────────────┐
│ Context Grounding &  │
│ Manifest Entities    │
└──────────┬───────────┘
           │
           ▼
┌────────────────────────────────────────────────────────┐
│ IN_INTERROGATION                                       │◀──────────────────────────┐
│ Interactive Claude 3.5 Sonnet Dialog Turn             │                           │
└──────────────────────────┬─────────────────────────────┘                           │
                           │                                                         │
                           ▼                                                         │
┌────────────────────────────────────────────────────────┐                           │
│ EVALUATING_COMPLETENESS                                │                           │
│ Deterministic 5-Dimension Rubric Evaluator             │                           │
└──────────────────────────┬─────────────────────────────┘                           │
                           │                                                         │
            ┌──────────────┴──────────────┐                                          │
            ▼                             ▼                                          │
    [Score >= 0.85?]              [Score < 0.85?]                                    │
            │                             │                                          │
           Yes                    ┌───────┴───────┐                                  │
            │                     ▼               ▼                                  │
            │              [Turns < 5]      [Turns >= 5]                             │
            │                     │               │                                  │
            │                     ▼               ▼                                  │
            │            NEEDS_CLARIFICATION ESCALATED_HUMAN_TRIAGE                  │
            │            (Missing elements   (Locked state:                          │
            │             probing question)   PO intervention required)              │
            │                     │                                                  │
            │                     └──────────────────────────────────────────────────┘
            ▼
┌──────────────────────┐
│ SPEC_READY           │
│ Generate Spec JSON   │
│ & Acceptance Tests   │
└──────────────────────┘
```

### **Grounding & System Prompting Strategy**

The agent receives a strict system persona:

* It acts as a Principal Systems Analyst.  
* It is supplied with high-level taxonomy paths from the Enterprise Manifest to steer business terminology toward verified entity schemas.  
* It must not ask open-ended questions like *"Can you tell me more?"* Instead, it must ask targeted questions: *"The Settlement Date must be validated against holidays. Which entity acts as the source of truth: `System-014 (HolidayCalendarDB)` or a custom dynamic date array?"*

### **Completeness Scoring Engine**

Before serialization, the dialog state is evaluated by an algorithmic rubric:

| Evaluated Dimension | Weight | Criteria for Pass (1.0) |
| :---- | :---- | :---- |
| **Actor & Role Model** | 15% | All personas defined with explicit permission sets. |
| **Data Ingress / Egress** | 25% | All input/output types fully defined, down to primitive/struct level. |
| **Deterministic Edge Cases** | 25% | Boundary failure handling explicitly mapped (e.g., timeouts, 4xx/5xx responses). |
| **Acceptance Criteria** | 25% | Minimum 2 Gherkin scenarios with clean Given/When/Then isolation. |
| **NFR Bounds** | 10% | Quantitative SLA latency limits and InfoSec classification provided. |

**Session State Machine & Transition Invariants:**  
The interrogation session conforms to an explicit, deterministic state machine:

* `INITIAL`: Stakeholder supplies raw intent and context grounding begins against verified enterprise manifests.  
* `IN_INTERROGATION`: Interactive turn execution driven by Claude 3.5 Sonnet to interrogate gaps and refine requirements.  
* `EVALUATING_COMPLETENESS`: Deterministic scoring across the 5 rubric dimensions, producing granular per-dimension scores and explicit feedback on missing or incomplete elements.  
* `SPEC_READY`: Reached strictly when the aggregated score is `>= 0.85`, compiling the structured JSON specification and executable Gherkin scenarios for capability matching.  
* `NEEDS_CLARIFICATION`: Triggered when the score is `< 0.85` and turn count is `< 5`, returning targeted probing questions focused specifically on identified missing elements.  
* `ESCALATED_HUMAN_TRIAGE`: Reached if turns reach `>= 5` while score remains `< 0.85`, tagging the session with an `AMBIGUOUS_REQUIREMENT` flag.

**Non-Negotiable Completeness Invariant:** Low-confidence or incomplete specifications cannot be bypassed, overridden, or force-dispatched by users or agents. Any spec failing to attain the `>= 0.85` threshold remains immutably locked in `NEEDS_CLARIFICATION` or `ESCALATED_HUMAN_TRIAGE` until explicit clarification or manual human triage sign-off is completed.

---

## **Subsystem B: The Heterogeneous Capability Registry & Matcher**

Enterprise scale mandates cataloging disparate implementations without forcing immediate refactoring.

```
Incoming Structured Spec
           │
     ┌─────┴─────────────────────────┐
     ▼                               ▼
Dense Semantic Path          Sparse Lexical Path
(OpenAI text-embedding-3-large) (BM25 Engine)
     │                               │
     ▼                               ▼
Vector Cosine Scoring         Token & Entity Match
(Weight: 0.60)                (Weight: 0.40)
     │                               │
     └───────────────┬───────────────┘
                     ▼
          Hybrid Ranked Matches
                     │
                     ▼
     Deterministic Extension Matrix
      • Score > 0.75 + Tier <= 2 ──▶ EXTEND
      • Score < 0.40             ──▶ GREENFIELD
      • Score > 0.75 + Legacy/VBA ──▶ HYBRID/REPLACE
```

### **Dual-Path Retrieval Indexing**

* **Semantic Vector Channel:** System manifests and capability definitions are converted to vector embeddings via `text-embedding-3-large` (3072 dimensions) and stored in a vector index (e.g., pgvector / Pinecone).  
* **Lexical Catalog Channel:** System technical keys, database columns, API paths, and function namespaces are tokenized into an inverted index via BM25 to catch exact identifier overlaps.  
* **Hybrid Score Computation:**  
  \$\$\\text{Score} \= 0.60 \\times \\text{CosineSimilarity} \+ 0.40 \\times \\text{NormalizedBM25}\$\$

### **Legacy Integration Adapters (Spreadsheets & Databases)**

* **Unmanaged Excel Models:** Rather than ingesting raw binary arrays, an extraction engine inspects `.xlsx` and `.xlsb` workbooks via OpenPyXL/Rust engines to compile an abstraction layer:  
  1. Named ranges, VBA function interfaces, and top-level column headers are parsed.  
  2. The schema mapper outputs a normalized `DataContract` of type `ExcelRangeMap`.  
  3. The match engine evaluates requirements against these virtual signatures without needing to deploy the spreadsheet.  
* **Legacy Databases without APIs:** Schema catalogers run off-peak crawlers against `INFORMATION_SCHEMA` metadata across SQL Server, DB2, and Oracle databases to generate synthetic OpenAPI models, treating legacy tables as passive data contracts.

---

## **Subsystem C: The PR-Style Triage Application**

The triage UI is designed around code-review interaction patterns familiar to product engineering teams.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Atlas Triage: PR #1042 — Add Intraday PnL Exposure Limits                              │
├─────────────────────────────────────────────────┬──────────────────────────────────────┤
│ ◀ Spec Tree View                                │ Review Workspace (Diff & Contracts) │
├─────────────────────────────────────────────────┼──────────────────────────────────────┤
│ ▼ General Information                           │ Target: System-018 (RiskAnalyticsEngine)│
│   • Submitter: Jane Doe (Trading Risk)          │ Action: EXTEND [Override ▼]          │
│   • Domain: Risk Engine / IntraDay             ├──────────────────────────────────────┤
│ ▼ Acceptance Criteria                           │ @@ -14,6 +14,14 @@ Contract DDL      │
│   ✔ Scenario 1: Nominal Exposure Checks         │  "risk_run_id": "uuid",              │
│   ● Scenario 2: Breach of Hard Limits           │+ "intraday_limit_breached": "boolean",│
│     (1 unresolved thread)                       │+ "override_authorized_by": "string"  │
│                                                 ├──────────────────────────────────────┤
│ ▼ Systems Impacted                              │ PO Thread on Scenario 2:             │
│   • System-018 (RiskAnalyticsEngine) [Match 0.88]│ "Ensure override_authorized_by checks│
│   • System-042 (LegacyAuditDB) [Match 0.52]     │  Active Directory group membership." │
│                                                 │ [Resolve] [Reply]                    │
└─────────────────────────────────────────────────┴──────────────────────────────────────┘
```

### **Core Components**

* **Side-by-Side Unified Specification Canvas:** Shows the natural language requirement alongside synthesized JSON schemas and the identified target application contracts.  
* **Inline Line-Level Threading:** POs can leave targeted commentary on individual Gherkin criteria lines or proposed schema definitions.  
* **Decision State Machine:** Enforces transition flows:

```
DRAFT ──▶ IN_REVIEW ──▶ APPROVED ──▶ DISPATCHED
             │   ▲
             ▼   │
     CHANGES_REQUESTED
```

*Approvals require zero open conversation threads and explicit validation against enterprise compliance policies.*

---

## **Subsystem D: Repository & Work Tracking Dispatcher**

Once approved, the dispatcher compiles human-reviewed decisions into execution payloads for developer agents.

```
   PO Approval Event
           │
           ▼
┌─────────────────────┐
│ GitHub App Dispatch │
└──────────┬──────────┘
           │
    ┌──────┴─────────────────────────────────┐
    ▼                                        ▼
Create Target Branch                     Draft Issue with Context
(e.g., `feature/factory-1042`)           (Machine Frontmatter + Prompts)
                                             │
                                             ▼
                                 Fire Agent Event Webhook
                                 (GitHub Copilot / Claude Code)
```

### **GitHub API Dispatch Workflow**

1. The dispatcher authenticates as a dedicated **GitHub App** with scoped write permissions across enterprise repositories.  
2. It queries the target repository designated in the `HandoffPayload`.  
3. It checks for a target branch; if non-existent, it provisions a working branch: `feature/factory-<spec_id_short>`.  
4. It creates an issue formatted with an integrated machine-readable context block:

````
<!-- ATLAS_SOFTWARE_FACTORY_CONTEXT
{
  "version": "1.0",
  "spec_id": "f81d4fae-7dec-11d0-a765-00a0c91e6bf6",
  "action": "EXTEND",
  "target_modules": ["src/analytics/pnl_engine.py", "tests/test_pnl_engine.py"],
  "rules": {
    "test_framework": "pytest",
    "strict_typing": true
  }
}
-->

## Feature Description
... [Standard Markdown Generated from StructuredRequirementSpec] ...

## Acceptance Tests (Executable Gherkin)
```gherkin
Scenario: Intraday Limit Breached
  Given trader "T-100" has a nominal limit of 5,000,000 USD
  When an order of 6,200,000 USD is placed
  Then reject order with status code "LIMIT_EXCEEDED"
  And emit an audit record to "AuditLogQueue"
````

# **Implementation Instructions for Agent**

1. Implement the scenario changes strictly matching the contracts above.  
2. Verify all existing tests pass without regressions.  
3. Open a Pull Request targeting `feature/factory-f81d4fae`.

```

5. The system emits an execution webhook to autonomous coding agents (e.g., Claude Code, GitHub Copilot Workspace), initiating branch creation, code editing, and test generation.

---

## 5. Architectural Evaluation & Potential Pitfalls
```

┌───────────────────────────────────────┬────────────────────────────────────────┐  
│ STRENGTHS                             │ PITFALLS                               │  
├───────────────────────────────────────┼────────────────────────────────────────┤  
│ • Structured Gherkin validation gates │ • The "Everything is an App" trap     │  
│ • Deterministic capability discovery  │ • Fragmented, unmanaged Excel models   │  
│ • Zero unstructured issue bodies      │ • Interrogation fatigue for POs/Users  │  
│ • PR-style review increases auditability│ • Manifest staleness across 100+ repos│  
└───────────────────────────────────────┴────────────────────────────────────────┘

```

### Critical Analysis

#### 1. The "Everything is an Application" Trap vs. Capability Federation
* **The Pitfall:** Treating legacy scripts, small data models, and microservices identically risks architectural fragmentation. A 20-line change to an Excel calculation engine should not trigger the same deployment pipeline as a microservice migration.
* **Mitigation:** The system classifies assets into **Capability Tiers (1 to 4)**:
  * *Tier 1 (Core Platforms):* Strict branch protections, manual review steps, full CI/CD deployment runs.
  * *Tier 4 (Shadow/Ad-hoc Assets):* Routed to isolation sandboxes or scheduled for retirement/refactoring into Tier 1/2 microservices rather than extended directly.

#### 2. Handling Unmanaged Excel Models
* **The Pitfall:** Over 60% of enterprise processes rely on undocumented VBA logic and shared spreadsheet calculations. Allowing agents to directly rewrite live `.xlsx` formulas on shared drives introduces silent calculation drift and concurrency failures.
* **Mitigation:** The Factory treats Excel files as **read-only source specifications**. When a modification is requested for an Excel model, the engine defaults to a **Shadow Extension** pattern: extracting the mathematical logic into a tested Python or TypeScript service, with a deprecation pathway for the legacy spreadsheet.

#### 3. LLM Interrogation Fatigue
* **The Pitfall:** Business stakeholders who submit ideas want rapid progress. Subjecting a non-technical stakeholder to an 8-turn technical interrogation regarding edge cases and SLA latencies causes system abandonment.
* **Mitigation:** Implement **Dynamic Audience Adaptation**. The interrogator determines technical depth based on the user's role:
  * Non-technical users receive simple, business-oriented questions (*"What should happen when the market is closed?"*).
  * The system infers non-functional requirements (latencies, classifications) from the business unit and historical defaults, highlighting inferred parameters for PO review during Stage 4.

#### 4. Manifest Staleness Across 100+ Applications
* **The Pitfall:** Hand-authored application manifests degrade rapidly as codebases change, causing the matching engine to make routing recommendations based on outdated information.
* **Mitigation:** Automated drift detection using GitHub Action webhooks. Every merged PR on an indexed repository triggers a lightweight extraction worker to rebuild that system's `EnterpriseSystemManifest` segment, maintaining synchronization across the index.

---

## 6. Implementation Roadmap for LLM Agents (Copilot & Anthropic)

This execution plan guides autonomous implementation agents (GitHub Copilot and Anthropic Claude) through building the Software Factory.
```

┌──────────────────────────────────────────────────────────────────────────────────┐  
│                             PHASED DELIVERY ROADMAP                              │  
├──────────────────────┬──────────────────────┬────────────────────────────────────┤  
│ Phase                │ Target Artifacts     │ Deliverables & Test Gates          │  
├──────────────────────┼──────────────────────┼────────────────────────────────────┤  
│ Phase 1: Foundation  │ Schemas & Manifests  │ • Pydantic / Zod models validated  │  
│                      │                      │ • Postgres \+ pgvector setup        │  
├──────────────────────┼──────────────────────┼────────────────────────────────────┤  
│ Phase 2: Spec Engine │ Interrogation Core   │ • Claude 3.5 Sonnet state machine  │  
│                      │                      │ • Completeness scoring tests       │  
├──────────────────────┼──────────────────────┼────────────────────────────────────┤  
│ Phase 3: Matching    │ Hybrid Search Engine │ • Vector embeddings pipeline       │  
│                      │                      │ • Match scoring validation tests   │  
├──────────────────────┼──────────────────────┼────────────────────────────────────┤  
│ Phase 4: PO Triage   │ Review Application   │ • React diff interface             │  
│                      │                      │ • State transition enforcement     │  
├──────────────────────┼──────────────────────┼────────────────────────────────────┤  
│ Phase 5: Handoff     │ Dispatch Service     │ • GitHub App integration           │  
│                      │                      │ • End-to-end trace verification    │  
├──────────────────────┼──────────────────────┼────────────────────────────────────┤  
│ Phase 6: Loom Hub    │ Skills & MCP Hub     │ • Hermetic plugin sandbox runtime  │  
│                      │                      │ • SKILL.md parser & tool discovery │  
├──────────────────────┼──────────────────────┼────────────────────────────────────┤  
│ Phase 7: PR Reviewer │ Architecture Diffs   │ • AST/Tree-sitter parser pipeline  │  
│                      │                      │ • Mermaid diagram diff generators  │  
├──────────────────────┼──────────────────────┼────────────────────────────────────┤  
│ Phase 8: Pulse Loop  │ Telemetry & Feedback │ • Cost attribution & DORA ingest  │  
│                      │                      │ • Factory triage feedback loop hook│  
└──────────────────────┴──────────────────────┴────────────────────────────────────┘

```

### Phase 1: Schemas & Manifest Store
* **Objective:** Establish the data models and persistent storage foundation.
* **Tasks for Agents:**
  * Implement the schemas from Section 3 as typed Pydantic models (Python 3.12) and Zod schemas (TypeScript 5).
  * Create a PostgreSQL database schema using `pgvector` to store system manifests, requirements, and session histories.
  * Populate the store with a synthetic testing seed: 100 system manifests spanning web services, legacy SQL databases, and Excel contract definitions.
* **Verification Gate:** Run unit tests validating strict bidirectional serialization across valid and malformed payloads.

### Phase 2: Interrogation & Specification Service
* **Objective:** Build the conversational refinement loop.
* **Tasks for Agents:**
  * Implement the conversation state machine using LangGraph or the Anthropic Client SDK.
  * Integrate the completeness scoring rubric; generate structured outputs via Claude structured tool calling.
  * Build the Gherkin scenario generator to turn open-ended business cases into acceptance criteria blocks.
* **Verification Gate:** Automated integration test asserting that ambiguous natural language input (e.g., *"We need limit tracking"*) completes with a validated score $\ge 0.85$ within 5 simulated conversation turns.

### Phase 3: Capability Matching Engine
* **Objective:** Implement the hybrid vector and lexical discovery layer.
* **Tasks for Agents:**
  * Write the indexing worker to compute `text-embedding-3-large` embeddings for all seeded application capabilities.
  * Build the lexical search service using PostgreSQL full-text search (`tsvector`) or Meilisearch.
  * Construct the hybrid ranker and decision matrix to assign `EXTEND`, `GREENFIELD`, or `HYBRID_INTEGRATION` status.
* **Verification Gate:** Retrieval evaluation demonstrating precision $\ge 0.85$ on top-3 matches across 50 test requirement queries.

### Phase 4: Triage & Review UI
* **Objective:** Build the collaborative PR-style web interface.
* **Tasks for Agents:**
  * Implement a React / Next.js web application using Tailwind CSS and shadcn/ui.
  * Construct diff-rendering components capable of visualizing delta modifications between incoming schemas and existing application manifests.
  * Implement line-level commenting, thread resolution, and the PO sign-off state machine.
* **Verification Gate:** End-to-end Cypress/Playwright suite covering requirement inspection, comment resolution, target application manual override, and final approval execution.

### Phase 5: GitHub Handoff Integration
* **Objective:** Connect the triage output to the GitHub App dispatch mechanism.
* **Tasks for Agents:**
  * Build an authenticated GitHub App integration that runs via Octokit or PyGithub.
  * Implement the issue-drafting template generator that embeds machine-readable context within target repositories.
  * Construct an audit tracking webhook to monitor downstream agent status (e.g., branch creation, test execution, draft PR generation).
* **Verification Gate:** End-to-end validation test: An initial unstructured prompt triggers the interrogation engine, receives automated sign-off, and creates an issue in a test GitHub repository that Claude Code or Copilot can parse and implement without error.
```

```

### Phase 6: Atlas Loom & Sandboxed Plugin Registry
* **Objective:** Stand up the centralized plugin repository and deterministic skill execution runtime.
* **Tasks for Agents:**
  * Implement the MCP/CLI registry server with cryptographic signing and verification for registered skills.
  * Build the SKILL.md metadata extractor to dynamically populate tool schemas via progressive disclosure.
  * Set up gVisor/Wasm isolated execution runners for running arbitrary agent-invoked tools.
* **Verification Gate:** Sandboxed execution tests confirming that untrusted tools cannot perform out-of-bounds network calls or unauthorized filesystem writes.

### Phase 7: PR Reviewer & Visual Architecture Engine
* **Objective:** Deploy context-aware pull request triaging and live visual architectural diffing.
* **Tasks for Agents:**
  * Build Tree-sitter AST extraction workers to map dependency relationships across modified files.
  * Construct C4 and Mermaid generator services that produce visual architecture overlays directly inside GitHub PR comments.
  * Implement the semantic blast-radius calculator measuring cross-system boundary exposure.
* **Verification Gate:** Automated validation ensuring architectural diff diagrams render correctly across 25 pull requests with complex cross-service dependencies.


### Phase 8: Atlas Pulse & Factory Closed-Loop Telemetry
* **Objective:** Implement full-lifecycle telemetry aggregation, security attribution, and feedback-driven intake prioritization.
* **Tasks for Agents:**
  * Integrate OpenTelemetry collectors and cloud billing ingestion (AWS CUR / GCP Billing Export).
  * Correlate code generated by autonomous agents against production defect rates, vulnerability scans, and MTTR.

  * Connect Atlas Pulse triggers to the Software Factory intake pipeline to automatically file and prioritize remediation specs for cost spikes and security alerts.
* **Verification Gate:** Closed-loop test simulating a cloud cost alert that auto-generates a prioritized optimization spec in the Factory intake queue.
```

---

# **7\. Atlas Extended Ecosystem Architecture**

The extended Atlas ecosystem expands autonomous software lifecycle governance beyond requirement intake into standardized agent execution, visual code review, and full operational telemetry.

## **Subsystem E: Atlas Loom (Agent Hub)**

Atlas Loom provides a governed, versioned, and deterministic repository of tools, scripts, and capabilities accessible to both Claude Code and GitHub Copilot agents.

* **Deterministic-First Execution Model:** Agents operate within strict capability constraints. Tools expose strongly typed JSON schemas over Model Context Protocol (MCP) and CLI wrappers, executing deterministically rather than relying on unstructured shell generation.  
* **SKILL.md Progressive Disclosure:** To conserve agent context windows, tools document capabilities via `SKILL.md` files. Metadata summaries are indexed and exposed during initial prompt assembly, while exhaustive parameters and execution examples load on demand only when a skill is invoked.  
* **Plugin Registry & Versioning:** Centralized registry tracking semver compatibility, cryptographic signatures, allowed network egress rules, and execution rate limits for every enterprise tool.  
* **Unified MCP & CLI Interfaces:** Standardized transport protocol allowing agents running across different platforms (local developer machines, GitHub Actions, cloud runners) to interact with enterprise databases, API mocking utilities, and testing harnesses.

## **Subsystem F: Atlas PR Reviewer**

Atlas PR Reviewer bridges code-level changes and system architecture through automated visual triage and blast-radius verification.

* **Live Architecture Diagram Generation:** Parses code diffs using Abstract Syntax Tree (AST) analyzers (Tree-sitter) to generate live C4 and Mermaid architecture diagrams reflecting structural changes before and after the PR.  
* **Visual Blast-Radius Mapping:** Highlights modified services, altered API contract boundaries, shared database tables, and downstream consumer dependencies directly on visual topology maps.  
* **Intelligent PR Queue Triaging:** Classifies incoming pull requests into risk tiers based on schema changes, test coverage deltas, and cross-domain impact, automatically routing low-risk PRs for fast-track merge while flagging high-blast-radius PRs for human architect review.  
* **Stateful Approval Enforcement:** Enforces that all contract delta discussions, InfoSec gates, and schema backward-compatibility checks are resolved prior to approving merge requests.

## **Subsystem G: Atlas Pulse (DevOps Insights)**

Atlas Pulse captures live telemetry from production environments and links it directly back to the autonomous software delivery lifecycle.

* **Unified Telemetry Ingestion:** Aggregates traces, logs, and metrics across enterprise services using OpenTelemetry protocols, mapping telemetry directly to system manifest IDs.  
* **DORA & Delivery Metrics:** Tracks deployment frequency, lead time for changes, change failure rate, and mean time to recovery across human and agent-generated pull requests.  
* **Cloud Hosting Cost Attribution:** Deconstructs infrastructure billing down to specific services, domain tags, and newly deployed features, detecting real-time cost anomalies following autonomous releases.  
* **Security & Vulnerability Scanning:** Continuously monitors deployed assets for CVE vulnerabilities, secret leaks, and SAST/DAST compliance violations.  
* **AI-Generation Drift & Defect Correlation:** Correlates production incidents and hotfixes with the generating LLM agent, prompt template, and intake spec, establishing empirical reliability baselines for autonomous coding workflows.

---

# **8\. Ecosystem Gaps, Critical Edge Cases & Architectural Enhancements**

As the Atlas platform evolves into a multi-agent autonomous engineering lifecycle, several critical architectural gaps emerge that require prescriptive mitigation strategies.

| Identified Gap | Operational Risk | Prescriptive Architectural Mitigation |
| :---- | :---- | :---- |
| **Stale PR Reviewer Architecture Diagrams** | Visual diffs calculated from static repository documentation fall out of sync with actual code implementations, misleading reviewers on true blast-radius exposure. | **Code-as-Diagram Compilation:** PR Reviewer extracts structural topology dynamically via AST parsing and import-graph extraction on every PR branch, eliminating reliance on manually maintained markdown diagrams. |
| **Decoupled Operational Feedback Loop** | Atlas Pulse detects production incidents, performance bottlenecks, and cost surges, but findings remain isolated in monitoring dashboards without driving engineering work. | **Telemetry-Driven Auto-Intake:** Trigger webhooks from Atlas Pulse directly into Software Factory Stage 1, automatically generating prioritized remediation specs for cost regressions, MTTR spikes, or unhandled errors. |
| **Atlas Loom Supply-Chain Vulnerabilities** | Autonomous agents executing external or community-contributed plugins risk prompt injection, credential exfiltration, and unauthorized lateral network movement. | **Hermetic Sandboxing & Attestation:** Enforce gVisor/WebAssembly container isolation for all plugin executions, mandatory Sigstore cryptographic signing for registered skills, and strict read-only environment variables. |
| **Context Window Exhaustion in PR Triage** | Large enterprise PRs spanning dozens of files exceed agent token limits during automated review, leading to hallucinated approvals or dropped critical boundary checks. | **AST-Guided Semantic Chunking:** Slice pull requests by dependency boundary rather than file lines; generate hierarchical summarization passes focusing on interface deltas, data contracts, and public entrypoints. |

---

# **9\. Proven Failure Modes, Missing Capabilities & Antigravity Build Blueprint**

## **9.1. Proven Failure Modes in Autonomous SDLC & Multi-Agent Systems**

* **Plausible-but-Wrong Code ("Regression to the Mean"):** Coding agents produce idiomatic, passing code that misses subtle domain invariants, security rules, or architectural boundaries—especially when given wide latitude without deterministic tests/gates.  
* **Self-Grading Ambiguity & Requirement Drift:** Asking an LLM whether a spec is "clear enough" overestimates completeness; freezing the spec before agent execution and enforcing independent checks prevents silent scope/requirement drift.  
* **Instruction-Only Rules vs. Enforced Gates:** Putting rules in prompts/markdown alone is not enforcement; critical invariants must live in linters, type-checkers, CI gates, and deterministic scripts/hooks.  
* **Review & Governance Bottlenecks:** When code generation speeds up, human review and slow governance committees become the bottleneck unless risk-tiered routing and automated checks absorb routine diffs.

## **9.2. Missing Capabilities to Consider Adding to Atlas**

* **Test/Eval & Verification Harness (Pre-Merge Proof):** Generating/running targeted acceptance/regression checks and invariants before human PR review so reviewers see evidence rather than raw claims.  
* **Environment, Secrets & Data Access Broker:** Ephemeral sandboxes, least-privilege credentials, and synthetic/masked test data—especially critical for legacy DBs and operational spreadsheets.  
* **Rollback & Release/Flag Control:** Automated canary/feature-flag rollback triggers tied to telemetry regressions.

## **9.3. Practical Notes for Building with Antigravity \+ ELK**

* **Document Split:** Keep a concise **Capability & Product Spec** (why/what, workflows, governance) separate from a **Technical & Build Spec** (schemas, APIs, state machines, acceptance tests) so Antigravity can build cleanly without mixing vision with implementation detail.  
* **React \+ Vite \+ ELK:** Pairing React/Vite (e.g., React Flow for canvas/interaction \+ `elkjs` for hierarchical/layered layout computation) works well for architecture and blast-radius views, provided layout runs off the main UI thread (e.g., Web Worker) for larger graphs and handles dynamic node sizing/ports cleanly.

---

# **10\. Repository Topology & Monorepo Architecture**

To support autonomous multi-agent engineering workflows while preventing cross-service interface drift, the Atlas ecosystem is architected as a unified, polyglot monorepo governed by strict workspace isolation rules.

## **10.1. Strategic Rationale for Monorepo Delivery**

* **Full Context for Coding Agents:** Autonomous implementation agents (Antigravity, Claude Code, GitHub Copilot) require visibility across inter-service boundaries to infer downstream contracts. A monorepo provides full project context locally without fragmented multi-repo cloning or multi-repository checkout credentials.  
* **Atomic Cross-Application Transactions:** A single pull request can mutate a schema definition in `/packages/schemas`, update ingestion endpoints in `/services/intake-engine`, adapt the UI in `/apps/spark`, and sync AST diagram mappings in `/apps/prism` simultaneously, eliminating multi-package version drift.  
* **Shared Tooling & Zero-Overhead Linking:** Turborepo paired with pnpm/npm workspaces enables zero-overhead local package linking, shared TypeScript/linting configurations, and cached incremental build and test pipelines across apps and services.

## **10.2. Strict Monorepo Folder Structure**

The repository enforces the following canonical top-level directory layout:

```
/apps
  /spark               # React + Vite (Intake & Triage UI)
  /prism               # React + Vite + ELK (PR Reviewer & Arch Visualizer)
  /pulse               # React + Vite (DevOps Observability Dashboard & Analytics Integration)
/packages
  /schemas             # Zod + JSONSchema definitions: RequirementSpec, SystemManifest, HandoffPayload
  /contracts           # API contracts, DDL mappings, ExcelRangeMap abstractions
  /ast-analyzer        # Tree-sitter AST parser & diagram compiler for Prism
  /vector-store        # pgvector & hybrid search clients
/services
  /intake-engine       # Node.js / TypeScript (Fastify / Express / NestJS) backend directly importing @atlas/schemas
  /matching-engine     # Capability & Catalog matching worker
  /github-dispatcher   # GitHub App webhook & issue handoff daemon
  /telemetry-collector # OpenTelemetry & cloud cost ingestion daemon
/agents
  /loom                # The Atlas Core deterministic skill registry, SKILL.md declarations, sandboxed plugins (Atlas Loom)
/docs
  /specs               # Capability & Product Spec, Technical Specs, architectural decision records (ADRs)
```

## **10.3. Monorepo Guardrails & Path-Based Isolation Rules**

* **Workspace & Package Boundary Enforcement:** Prevent illegal cross-importing between isolated apps using `dependency-cruiser`, ESLint project boundary rules, and git pre-commit hooks via `lint-staged`.  
* **Agent Scope-Bounding:** Developer agents (Claude Code, Antigravity) are launched with scoped working directories or restricted git diff boundaries (e.g., `--cwd apps/spark`), preventing collateral edits to unrelated services or documentation during specialized implementation tasks.  
* **Path-Based CI/CD Triggers:** CI matrix workflows filter execution by changed paths: modifications restricted to `/apps/spark` only trigger tests and build steps for Spark, whereas modifications to shared packages such as `/packages/schemas` trigger full verification sweeps across all dependent applications and services.