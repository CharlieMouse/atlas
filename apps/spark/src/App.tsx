import { useEffect, useState, type FormEvent } from "react";
import type {
  BusinessUnit,
  CapabilityMatchResult,
  StructuredRequirementSpec,
  TaxonomyConfiguration,
  TriageRecord,
  Urgency,
} from "@atlas/schemas";
import { fetchJson } from "./lib/api.js";
import { CapabilityMatchView } from "./components/CapabilityMatchView.js";
import {
  getActiveStepNumber,
  StageProgressStepper,
  type ActiveStageNumber,
  type IntakeStepState,
} from "./components/StageProgressStepper.js";
import { TriageReviewView } from "./components/TriageReviewView.js";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface TurnResponse {
  state: IntakeStepState;
  turn_count: number;
  score: number;
  missing_elements: string[];
  assistant_message?: string;
}

const BUSINESS_UNITS: BusinessUnit[] = [
  "Trading",
  "Risk",
  "Operations",
  "Finance",
  "Compliance",
  "Sales",
];

const URGENCIES: Urgency[] = ["Low", "Medium", "High", "Critical"];

const STAGE_SUBTITLES: Record<ActiveStageNumber, string> = {
  1: "Stage 1: Business Idea & Intent Ingestion",
  2: "Stage 2: Socratic Requirement Interrogation",
  3: "Stage 3: Enterprise Capability Matching & Routing",
  4: "Stage 4: Product Owner Triage & Collaborative Review",
  5: "Stage 5: Downstream Target Dispatch & Handoff",
};

export function App() {
  const [taxonomy, setTaxonomy] = useState<TaxonomyConfiguration | null>(null);
  const [businessUnit, setBusinessUnit] = useState<BusinessUnit>("Risk");
  const [urgency, setUrgency] = useState<Urgency>("Medium");
  const [email, setEmail] = useState("analyst@atlas.enterprise");
  const [name, setName] = useState("Alex Rivera");
  const [role, setRole] = useState("Risk Analyst");
  const [rawDescription, setRawDescription] = useState("");

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionState, setSessionState] = useState<IntakeStepState>("INITIAL");
  const [stageOverride, setStageOverride] = useState<ActiveStageNumber | null>(
    null,
  );
  const [score, setScore] = useState<number>(0);
  const [turnCount, setTurnCount] = useState<number>(0);
  const [missingElements, setMissingElements] = useState<string[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [turnInput, setTurnInput] = useState("");
  const [compiledSpec, setCompiledSpec] =
    useState<StructuredRequirementSpec | null>(null);
  const [matchResult, setMatchResult] = useState<CapabilityMatchResult | null>(
    null,
  );
  const [triageRecord, setTriageRecord] = useState<TriageRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const activeStep: ActiveStageNumber =
    stageOverride ?? getActiveStepNumber(sessionState);
  const scorePercent = Math.round(score * 100);

  useEffect(() => {
    fetch("/api/v1/taxonomy")
      .then((res) => (res.ok ? res.json() : Promise.reject(res.statusText)))
      .then((data: TaxonomyConfiguration) => setTaxonomy(data))
      .catch(() => {
        // Taxonomy endpoint may be offline during isolated UI preview
      });
  }, []);

  async function handleStartSession(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const body = await fetchJson<{
        session_id: string;
        state: IntakeStepState;
        initial_prompt: string;
      }>("/api/v1/intake/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intake_id: crypto.randomUUID(),
          submitter: { email, name, role },
          business_unit: businessUnit,
          raw_description: rawDescription,
          urgency,
        }),
      });
      setSessionId(body.session_id);
      setSessionState(body.state);
      setMessages([
        { role: "user", content: rawDescription },
        { role: "assistant", content: body.initial_prompt },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setBusy(false);
    }
  }

  async function handleSendTurn(e: FormEvent) {
    e.preventDefault();
    if (!sessionId || !turnInput.trim()) return;
    setError(null);
    setBusy(true);
    const userText = turnInput.trim();
    setTurnInput("");
    try {
      const body = await fetchJson<TurnResponse>(
        `/api/v1/intake/sessions/${sessionId}/turns`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ response: userText }),
        },
      );

      setSessionState(body.state);
      setScore(body.score);
      setTurnCount(body.turn_count);
      setMissingElements(body.missing_elements);
      setMessages((prev) => [
        ...prev,
        { role: "user", content: userText },
        ...(body.assistant_message
          ? [{ role: "assistant" as const, content: body.assistant_message }]
          : []),
      ]);

      if (body.state === "SPEC_READY") {
        const full = await fetchJson<{
          history?: ChatMessage[];
          structured_spec?: StructuredRequirementSpec | null;
        }>(`/api/v1/intake/sessions/${sessionId}`);
        setMessages(full.history ?? []);
        setCompiledSpec(full.structured_spec ?? null);

        const matchData = await fetchJson<CapabilityMatchResult>(
          "/api/v1/matching/evaluate",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id: sessionId }),
          },
        );
        setMatchResult(matchData);
        setStageOverride(3);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setBusy(false);
    }
  }

  async function handleProceedToTriage() {
    if (!sessionId || !matchResult) return;
    setError(null);
    setBusy(true);
    try {
      const body = await fetchJson<TriageRecord>("/api/v1/triage/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          action_confirmed: matchResult.suggested_action,
          assigned_po: "po@atlas.enterprise",
        }),
      });
      setTriageRecord(body);
      setStageOverride(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <StageProgressStepper
        state={sessionState}
        activeStepOverride={activeStep}
      />

      <header className="mb-8 flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Atlas Spark
          </h1>
          <p className="text-sm text-slate-400">
            {STAGE_SUBTITLES[activeStep]}
          </p>
        </div>
        <div className="text-right text-xs text-slate-400">
          <div>
            State:{" "}
            <span className="font-mono text-sky-400">{sessionState}</span>
          </div>
          <div>
            Completeness:{" "}
            <span className="font-mono text-emerald-400">{scorePercent}%</span>{" "}
            (Turn {turnCount}/5)
          </div>
        </div>
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-800 bg-rose-950/60 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {activeStep === 1 || !sessionId ? (
        <form
          onSubmit={handleStartSession}
          className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-300">Name</span>
              <input
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-300">Email</span>
              <input
                type="email"
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-300">Role</span>
              <input
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-300">Business Unit</span>
              <select
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                value={businessUnit}
                onChange={(e) =>
                  setBusinessUnit(e.target.value as BusinessUnit)
                }
              >
                {BUSINESS_UNITS.map((bu) => (
                  <option key={bu} value={bu}>
                    {bu}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-300">Urgency</span>
              <select
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as Urgency)}
              >
                {URGENCIES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {taxonomy && (
            <div className="rounded-md border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-400">
              Loaded taxonomy:{" "}
              <span className="text-slate-200">
                {taxonomy.lines_of_business[0]?.name}
              </span>{" "}
              ({taxonomy.departments.length} departments,{" "}
              {taxonomy.technology_assets.length} systems)
            </div>
          )}

          <label className="block text-sm">
            <span className="mb-1 block text-slate-300">
              Idea / Requirement Description (min 20 chars)
            </span>
            <textarea
              rows={4}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              placeholder="Describe the business problem, target workflows, and expected outcomes..."
              value={rawDescription}
              onChange={(e) => setRawDescription(e.target.value)}
              minLength={20}
              required
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-50"
          >
            {busy ? "Starting..." : "Start Interrogation"}
          </button>
        </form>
      ) : activeStep === 3 && matchResult ? (
        <CapabilityMatchView
          match={matchResult}
          onProceedToTriage={handleProceedToTriage}
        />
      ) : activeStep === 4 && triageRecord && compiledSpec && matchResult ? (
        <TriageReviewView
          triage={triageRecord}
          spec={compiledSpec}
          match={matchResult}
          submitter={{ name, email, role, businessUnit }}
          onTriageUpdated={setTriageRecord}
          onApproved={() => setStageOverride(5)}
        />
      ) : activeStep === 5 ? (
        <section className="rounded-xl border border-emerald-800/70 bg-emerald-950/20 p-6">
          <h2 className="mb-2 text-base font-semibold text-emerald-300">
            Approved &amp; Unlocked for Agent Handoff
          </h2>
          <p className="text-sm text-slate-300">
            Triage record{" "}
            <span className="font-mono text-sky-300">
              {triageRecord?.triage_id}
            </span>{" "}
            is <span className="font-mono text-emerald-300">APPROVED</span> with
            action{" "}
            <span className="font-mono text-white">
              {triageRecord?.action_confirmed}
            </span>
            . Ready for Stage 5 target repository dispatch.
          </p>
        </section>
      ) : (
        <div className="space-y-6">
          <section
            aria-label="Completeness score meter"
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
          >
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">
                Specification Completeness Meter
              </span>
              <span className="font-mono text-slate-300">
                {scorePercent}%{" "}
                <span className="text-slate-500">(target: 85%)</span>
              </span>
            </div>
            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all duration-300 ${
                  score >= 0.85 ? "bg-emerald-500" : "bg-sky-500"
                }`}
                style={{ width: `${Math.min(100, Math.max(0, scorePercent))}%` }}
              />
              <div
                aria-hidden="true"
                title="85% pass threshold"
                className="absolute inset-y-0 left-[85%] w-0.5 bg-amber-400/80"
              />
            </div>
          </section>

          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`rounded-lg px-4 py-3 text-sm ${
                  msg.role === "user"
                    ? "ml-10 bg-sky-950/60 text-sky-100"
                    : "mr-10 bg-slate-800/80 text-slate-200"
                }`}
              >
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {msg.role}
                </div>
                {msg.content}
              </div>
            ))}
          </div>

          {missingElements.length > 0 && (
            <div className="rounded-xl border border-amber-800/60 bg-amber-950/30 p-4 text-xs text-amber-200">
              <div className="mb-1 font-semibold">Missing Rubric Elements:</div>
              <ul className="list-disc space-y-1 pl-4">
                {missingElements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {sessionState !== "SPEC_READY" &&
            sessionState !== "ESCALATED_HUMAN_TRIAGE" && (
              <form onSubmit={handleSendTurn} className="flex gap-3">
                <input
                  className="flex-1 rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  placeholder="Provide actors, inputs/outputs, failure boundaries, Given/When/Then, SLA..."
                  value={turnInput}
                  onChange={(e) => setTurnInput(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-50"
                >
                  {busy ? "Sending..." : "Submit Turn"}
                </button>
              </form>
            )}

          {compiledSpec && (
            <div className="rounded-xl border border-emerald-800/70 bg-emerald-950/20 p-4">
              <div className="mb-2 text-sm font-semibold text-emerald-300">
                Compiled StructuredRequirementSpec
              </div>
              <pre className="overflow-x-auto text-xs text-slate-200">
                {JSON.stringify(compiledSpec, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
