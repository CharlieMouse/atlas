import type {
  Actor,
  FunctionalRequirement,
  GherkinScenario,
  NonFunctionalRequirements,
} from "@atlas/schemas";

export const COMPLETENESS_THRESHOLD = 0.85;

export const RUBRIC_WEIGHTS = {
  actor_role_model: 0.15,
  data_ingress_egress: 0.25,
  deterministic_edge_cases: 0.25,
  acceptance_criteria: 0.25,
  nfr_bounds: 0.1,
} as const;

export type RubricDimension = keyof typeof RUBRIC_WEIGHTS;

export interface EdgeCaseBoundary {
  condition: string;
  handling: string;
}

export interface DraftRequirementInput {
  spec_id?: string;
  title?: string;
  domain?: string;
  actors?: Actor[];
  functional_requirements?: FunctionalRequirement[];
  acceptance_criteria?: GherkinScenario[];
  non_functional_requirements?: Partial<NonFunctionalRequirements>;
  edge_cases?: EdgeCaseBoundary[];
}

export interface DimensionScore {
  score: number;
  weight: number;
  weightedScore: number;
  passed: boolean;
}

export interface CompletenessEvaluation {
  score: number;
  passed: boolean;
  dimensions: Record<RubricDimension, DimensionScore>;
  missingElements: string[];
}

const FAILURE_BOUNDARY_PATTERN =
  /\b(timeout|4xx|5xx|error|fail|failure|reject|fallback|retry|exception|invalid|boundary|unavailable|breach)\b/i;

const SECURITY_CLASSIFICATIONS = new Set([
  "Public",
  "Internal",
  "Confidential",
  "Restricted",
]);

function hasNonEmptyStrings(values: unknown): boolean {
  return (
    Array.isArray(values) &&
    values.length > 0 &&
    values.every((v) => typeof v === "string" && v.trim().length > 0)
  );
}

function evaluateActorRoleModel(
  actors: Actor[] | undefined,
  missing: string[],
): number {
  if (!Array.isArray(actors) || actors.length === 0) {
    missing.push("Missing actor and role definitions with explicit permission sets");
    return 0;
  }

  let validCount = 0;
  for (const actor of actors) {
    const hasRole = typeof actor.role === "string" && actor.role.trim().length > 0;
    const hasPerms = hasNonEmptyStrings(actor.permissions);
    if (hasRole && hasPerms) {
      validCount += 1;
    } else {
      missing.push(
        `Actor '${actor.role || "unknown"}' is missing explicit permissions`,
      );
    }
  }

  return validCount / actors.length;
}

function evaluateDataIngressEgress(
  reqs: FunctionalRequirement[] | undefined,
  missing: string[],
): number {
  if (!Array.isArray(reqs) || reqs.length === 0) {
    missing.push(
      "Missing functional requirements with typed input_data and output_data schemas",
    );
    return 0;
  }

  let validCount = 0;
  for (const req of reqs) {
    const hasId = typeof req.id === "string" && req.id.trim().length > 0;
    const hasDesc =
      typeof req.description === "string" && req.description.trim().length > 0;
    const hasInput =
      req.input_data !== null &&
      typeof req.input_data === "object" &&
      Object.keys(req.input_data).length > 0;
    const hasOutput =
      req.output_data !== null &&
      typeof req.output_data === "object" &&
      Object.keys(req.output_data).length > 0;

    if (hasId && hasDesc && hasInput && hasOutput) {
      validCount += 1;
    } else {
      missing.push(
        `Requirement '${req.id || "unknown"}' is missing typed input_data or output_data fields`,
      );
    }
  }

  return validCount / reqs.length;
}

function isValidGherkinScenario(scenario: GherkinScenario): boolean {
  return (
    typeof scenario.scenario_id === "string" &&
    scenario.scenario_id.trim().length > 0 &&
    typeof scenario.title === "string" &&
    scenario.title.trim().length > 0 &&
    hasNonEmptyStrings(scenario.given) &&
    hasNonEmptyStrings(scenario.when) &&
    hasNonEmptyStrings(scenario.then)
  );
}

function evaluateDeterministicEdgeCases(
  draft: DraftRequirementInput,
  missing: string[],
): number {
  const validEdgeCases = (draft.edge_cases ?? []).filter(
    (ec) =>
      typeof ec.condition === "string" &&
      ec.condition.trim().length > 0 &&
      typeof ec.handling === "string" &&
      ec.handling.trim().length > 0,
  );
  if (validEdgeCases.length > 0) {
    return 1;
  }

  const hasFailureScenario = (draft.acceptance_criteria ?? []).some(
    (sc) =>
      isValidGherkinScenario(sc) &&
      (FAILURE_BOUNDARY_PATTERN.test(sc.title) ||
        sc.when.some((w) => FAILURE_BOUNDARY_PATTERN.test(w)) ||
        sc.then.some((t) => FAILURE_BOUNDARY_PATTERN.test(t))),
  );
  if (hasFailureScenario) {
    return 1;
  }

  const hasFailureRequirement = (draft.functional_requirements ?? []).some((fr) =>
    FAILURE_BOUNDARY_PATTERN.test(fr.description),
  );
  if (hasFailureRequirement) {
    return 0.5;
  }

  missing.push("Undefined failure boundary for timeout, error, or invalid input handling");
  return 0;
}

function evaluateAcceptanceCriteria(
  scenarios: GherkinScenario[] | undefined,
  missing: string[],
): number {
  if (!Array.isArray(scenarios) || scenarios.length === 0) {
    missing.push("Missing valid Given/When/Then Gherkin acceptance criteria scenarios");
    return 0;
  }

  const validScenarios = scenarios.filter(isValidGherkinScenario);
  if (validScenarios.length >= 2) {
    return 1;
  }
  if (validScenarios.length === 1) {
    missing.push("At least 2 valid Given/When/Then Gherkin scenarios are required (found 1)");
    return 0.5;
  }

  missing.push("Acceptance criteria scenarios are missing valid Given/When/Then blocks");
  return 0;
}

function evaluateNfrBounds(
  nfr: Partial<NonFunctionalRequirements> | undefined,
  missing: string[],
): number {
  if (!nfr) {
    missing.push("Missing latency SLA");
    missing.push("Missing InfoSec security classification");
    missing.push("Missing availability target (90.0 - 99.999)");
    return 0;
  }

  let passed = 0;
  if (
    typeof nfr.latency_sla_ms === "number" &&
    Number.isInteger(nfr.latency_sla_ms) &&
    nfr.latency_sla_ms > 0
  ) {
    passed += 1;
  } else {
    missing.push("Missing latency SLA");
  }

  if (
    typeof nfr.security_classification === "string" &&
    SECURITY_CLASSIFICATIONS.has(nfr.security_classification)
  ) {
    passed += 1;
  } else {
    missing.push("Missing InfoSec security classification");
  }

  if (
    typeof nfr.availability_target === "number" &&
    nfr.availability_target >= 90.0 &&
    nfr.availability_target <= 99.999
  ) {
    passed += 1;
  } else {
    missing.push("Missing availability target (90.0 - 99.999)");
  }

  return passed / 3;
}

/**
 * Evaluates a draft requirement specification against the 5-dimension
 * deterministic completeness rubric defined in Subsystem A.
 */
export function evaluateCompleteness(
  draft: DraftRequirementInput,
): CompletenessEvaluation {
  const missingElements: string[] = [];

  const rawScores: Record<RubricDimension, number> = {
    actor_role_model: evaluateActorRoleModel(draft.actors, missingElements),
    data_ingress_egress: evaluateDataIngressEgress(
      draft.functional_requirements,
      missingElements,
    ),
    deterministic_edge_cases: evaluateDeterministicEdgeCases(
      draft,
      missingElements,
    ),
    acceptance_criteria: evaluateAcceptanceCriteria(
      draft.acceptance_criteria,
      missingElements,
    ),
    nfr_bounds: evaluateNfrBounds(
      draft.non_functional_requirements,
      missingElements,
    ),
  };

  const dimensions = {} as Record<RubricDimension, DimensionScore>;
  let total = 0;

  for (const key of Object.keys(RUBRIC_WEIGHTS) as RubricDimension[]) {
    const weight = RUBRIC_WEIGHTS[key];
    const score = rawScores[key];
    const weightedScore = Math.round(score * weight * 10000) / 10000;
    total += weightedScore;
    dimensions[key] = {
      score,
      weight,
      weightedScore,
      passed: score === 1,
    };
  }

  const normalizedScore = Math.min(1, Math.max(0, Math.round(total * 10000) / 10000));

  return {
    score: normalizedScore,
    passed: normalizedScore >= COMPLETENESS_THRESHOLD,
    dimensions,
    missingElements,
  };
}
