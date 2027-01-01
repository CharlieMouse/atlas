import { describe, expect, it } from "vitest";
import type { IdeaIntakeRequest } from "@atlas/schemas";
import {
  createInterrogationSession,
  evaluateCompleteness,
  startInterrogation,
  submitInterrogationTurn,
  transitionToSpecReady,
} from "../src/index.js";

const BASE_INTAKE: IdeaIntakeRequest = {
  intake_id: "11111111-1111-4111-8111-111111111111",
  submitter: {
    email: "trader@atlas.enterprise",
    name: "Jordan Blake",
    role: "Equity Desk Lead",
  },
  business_unit: "Risk",
  raw_description: "Need limit check for intraday equity desk exposure.",
  urgency: "High",
};

describe("@atlas/intake-engine", () => {
  it("scores a vague proposal < 0.85, identifies missing fields, and transitions to NEEDS_CLARIFICATION", () => {
    let session = createInterrogationSession(BASE_INTAKE);
    expect(session.state).toBe("INITIAL");

    session = startInterrogation(session);
    expect(session.state).toBe("IN_INTERROGATION");

    session = submitInterrogationTurn(session, {
      title: "Need limit check",
      actors: [{ role: "Trader", permissions: [] }],
      functional_requirements: [
        {
          id: "FR-1",
          description: "Need limit check",
          input_data: {},
          output_data: {},
        },
      ],
      acceptance_criteria: [],
    });

    expect(session.state).toBe("NEEDS_CLARIFICATION");
    expect(session.turnCount).toBe(1);
    expect(session.lastEvaluation?.score).toBeLessThan(0.85);
    expect(session.lastEvaluation?.missingElements.length).toBeGreaterThan(0);
    expect(session.lastEvaluation?.missingElements).toContain(
      "Missing latency SLA",
    );
    expect(session.probingQuestions.length).toBeGreaterThan(0);

    // Enforce invariant: cannot force-transition to SPEC_READY below 0.85
    expect(() => transitionToSpecReady(session)).toThrow(/Invariant violation/);
  });

  it("scores a fully articulated proposal >= 0.85 and transitions to SPEC_READY", () => {
    let session = startInterrogation(createInterrogationSession(BASE_INTAKE));

    session = submitInterrogationTurn(session, {
      title: "Intraday Equity Exposure Limit Check",
      domain: "Market Risk",
      actors: [
        { role: "Equity Trader", permissions: ["submit:order", "read:limits"] },
        { role: "Risk Officer", permissions: ["override:limit", "read:audit"] },
      ],
      functional_requirements: [
        {
          id: "FR-001",
          description:
            "Evaluate pre-trade notional exposure against desk limit and reject on timeout or breach.",
          input_data: {
            desk_id: "string",
            order_notional_usd: "number",
            ticker: "string",
          },
          output_data: {
            approved: "boolean",
            remaining_headroom_usd: "number",
            rejection_reason: "string",
          },
        },
      ],
      edge_cases: [
        {
          condition: "Limit service timeout > 50ms",
          handling: "Fail closed with 504 Gateway Timeout and emit alert",
        },
      ],
      acceptance_criteria: [
        {
          scenario_id: "AC-001",
          title: "Approve order within desk limit",
          given: ["Desk limit headroom is $5M"],
          when: ["Trader submits $1M equity order"],
          then: ["Order is approved with $4M remaining headroom"],
        },
        {
          scenario_id: "AC-002",
          title: "Reject order on limit service timeout",
          given: ["Limit service does not respond within 50ms"],
          when: ["Pre-trade check invokes limit service"],
          then: ["Order is rejected with timeout boundary error"],
        },
      ],
      non_functional_requirements: {
        latency_sla_ms: 50,
        security_classification: "Confidential",
        availability_target: 99.99,
      },
    });

    expect(session.state).toBe("SPEC_READY");
    expect(session.lastEvaluation?.score).toBeGreaterThanOrEqual(0.85);
    expect(session.lastEvaluation?.passed).toBe(true);
    expect(session.compiledSpec).toBeDefined();
    expect(session.compiledSpec?.completeness_score).toBeGreaterThanOrEqual(
      0.85,
    );
  });

  it("escalates to ESCALATED_HUMAN_TRIAGE after 5 incomplete turns and prevents SPEC_READY", () => {
    let session = startInterrogation(createInterrogationSession(BASE_INTAKE));

    for (let turn = 1; turn <= 4; turn += 1) {
      session = submitInterrogationTurn(session, {
        title: `Vague attempt ${turn}`,
      });
      expect(session.state).toBe("NEEDS_CLARIFICATION");
      expect(session.turnCount).toBe(turn);
    }

    // 5th incomplete turn triggers ESCALATED_HUMAN_TRIAGE
    session = submitInterrogationTurn(session, {
      title: "Vague attempt 5",
    });

    expect(session.turnCount).toBe(5);
    expect(session.state).toBe("ESCALATED_HUMAN_TRIAGE");
    expect(session.flags).toContain("AMBIGUOUS_REQUIREMENT");
    expect(() => transitionToSpecReady(session)).toThrow(/Invariant violation/);
    expect(() =>
      submitInterrogationTurn(session, { title: "Locked turn" }),
    ).toThrow(/locked or invalid state/);
  });

  it("computes exact weighted score in evaluateCompleteness", () => {
    const emptyEval = evaluateCompleteness({});
    expect(emptyEval.score).toBe(0);
    expect(emptyEval.passed).toBe(false);
    expect(emptyEval.missingElements).toHaveLength(7);
  });
});
