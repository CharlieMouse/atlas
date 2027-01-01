import { describe, expect, it } from "vitest";
import { buildServer } from "../src/server.js";

describe("Intake Engine REST API", () => {
  it("serves taxonomy and runs an intake session through to SPEC_READY", async () => {
    const app = await buildServer();

    const taxRes = await app.inject({
      method: "GET",
      url: "/api/v1/taxonomy",
    });
    expect(taxRes.statusCode).toBe(200);
    const taxonomy = taxRes.json();
    expect(taxonomy.lines_of_business[0].name).toBe("Investments");

    const createRes = await app.inject({
      method: "POST",
      url: "/api/v1/intake/sessions",
      payload: {
        intake_id: "11111111-1111-4111-8111-111111111111",
        submitter: {
          email: "analyst@atlas.enterprise",
          name: "Alex Rivera",
          role: "Risk Analyst",
        },
        business_unit: "Risk",
        raw_description:
          "Automate intraday margin call reconciliation with real-time alerts.",
        urgency: "High",
      },
    });
    expect(createRes.statusCode).toBe(201);
    const created = createRes.json();
    expect(created.state).toBe("IN_INTERROGATION");
    expect(created.session_id).toBeTruthy();

    // Vague first turn -> NEEDS_CLARIFICATION
    const turn1 = await app.inject({
      method: "POST",
      url: `/api/v1/intake/sessions/${created.session_id}/turns`,
      payload: { response: "Just check limits quickly." },
    });
    expect(turn1.statusCode).toBe(200);
    const t1Body = turn1.json();
    expect(t1Body.state).toBe("NEEDS_CLARIFICATION");
    expect(t1Body.turn_count).toBe(1);
    expect(t1Body.score).toBeLessThan(0.85);
    expect(t1Body.missing_elements.length).toBeGreaterThan(0);
    expect(typeof t1Body.assistant_message).toBe("string");
    expect(t1Body.probing_questions.length).toBeGreaterThanOrEqual(1);
    expect(t1Body.probing_questions.length).toBeLessThanOrEqual(2);

    // Complete second turn -> SPEC_READY
    const turn2 = await app.inject({
      method: "POST",
      url: `/api/v1/intake/sessions/${created.session_id}/turns`,
      payload: {
        response:
          "Actors: Risk Analyst, Operations Lead. Inputs: desk_id, margin_amount. Outputs: status, breach_flag. Timeout > 100ms fails closed with 504 error. Given desk positions loaded When reconciliation runs Then exception alert is emitted. Given service times out When check runs Then 504 error is returned. SLA 100ms, Confidential, 99.95%.",
      },
    });
    expect(turn2.statusCode).toBe(200);
    const t2Body = turn2.json();
    expect(t2Body.state).toBe("SPEC_READY");
    expect(t2Body.score).toBeGreaterThanOrEqual(0.85);

    const getRes = await app.inject({
      method: "GET",
      url: `/api/v1/intake/sessions/${created.session_id}`,
    });
    expect(getRes.statusCode).toBe(200);
    const sessionState = getRes.json();
    expect(sessionState.state).toBe("SPEC_READY");
    expect(sessionState.structured_spec).toBeTruthy();
    expect(sessionState.history.length).toBeGreaterThanOrEqual(4);

    await app.close();
  });
});
