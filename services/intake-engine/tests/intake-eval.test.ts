import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { IdeaIntakeRequest } from "@atlas/schemas";
import {
  createInterrogationSession,
  evaluateCompleteness,
  startInterrogation,
  submitInterrogationTurn,
  transitionToSpecReady,
  type DraftRequirementInput,
  type InterrogationState,
  type RubricDimension,
} from "../src/index.js";

interface BenchmarkCase {
  id: string;
  description: string;
  intake: IdeaIntakeRequest;
  turns: DraftRequirementInput[];
  expected: {
    state: InterrogationState;
    turn_count: number;
    score_min: number;
    score_max: number;
    failing_dimensions: RubricDimension[];
    missing_keywords: string[];
    exact_missing_count: number | null;
  };
}

const fixturesPath = resolve(
  process.cwd(),
  "tests/fixtures/eval-benchmarks.json",
);
const benchmarks: BenchmarkCase[] = JSON.parse(
  readFileSync(fixturesPath, "utf-8"),
);

describe("Spark Interrogation Eval Benchmarks", () => {
  it.each(benchmarks)("$id: $description", (bench) => {
    let session = startInterrogation(createInterrogationSession(bench.intake));

    for (const turnPatch of bench.turns) {
      session = submitInterrogationTurn(session, turnPatch);
    }

    const evaluation = evaluateCompleteness(session.draftSpec);

    expect(session.state).toBe(bench.expected.state);
    expect(session.turnCount).toBe(bench.expected.turn_count);
    expect(evaluation.score).toBeGreaterThanOrEqual(bench.expected.score_min);
    expect(evaluation.score).toBeLessThanOrEqual(bench.expected.score_max);

    for (const dim of bench.expected.failing_dimensions) {
      expect(evaluation.dimensions[dim].passed).toBe(false);
    }

    const joinedMissing = evaluation.missingElements.join(" | ");
    for (const keyword of bench.expected.missing_keywords) {
      expect(joinedMissing.toLowerCase()).toContain(keyword.toLowerCase());
    }

    if (bench.expected.exact_missing_count !== null) {
      expect(evaluation.missingElements).toHaveLength(
        bench.expected.exact_missing_count,
      );
    }

    // Non-force-through invariant: score < 0.85 cannot transition to SPEC_READY
    if (evaluation.score < 0.85) {
      expect(() => transitionToSpecReady(session)).toThrow(
        /Invariant violation/,
      );
    }
  });
});
