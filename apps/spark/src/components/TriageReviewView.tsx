import { useState, type FormEvent } from "react";
import { fetchJson } from "../lib/api.js";
import type {
  CapabilityMatchResult,
  StructuredRequirementSpec,
  SuggestedAction,
  TriageRecord,
} from "@atlas/schemas";

interface SubmitterInfo {
  name: string;
  email: string;
  role: string;
  businessUnit: string;
}

interface TriageReviewViewProps {
  triage: TriageRecord;
  spec: StructuredRequirementSpec;
  match: CapabilityMatchResult;
  submitter: SubmitterInfo;
  onTriageUpdated: (updated: TriageRecord) => void;
  onApproved: (updated: TriageRecord) => void;
}

const STATUS_STYLES: Record<string, string> = {
  IN_REVIEW: "border-sky-500/50 bg-sky-500/20 text-sky-300",
  CHANGES_REQUESTED: "border-amber-500/50 bg-amber-500/20 text-amber-300",
  APPROVED: "border-emerald-500/50 bg-emerald-500/20 text-emerald-300",
  DISPATCHED: "border-purple-500/50 bg-purple-500/20 text-purple-300",
};

export function TriageReviewView({
  triage,
  spec,
  match,
  submitter,
  onTriageUpdated,
  onApproved,
}: TriageReviewViewProps) {
  const [assignedPo, setAssignedPo] = useState(triage.assigned_po);
  const [activeCommentPath, setActiveCommentPath] = useState<string | null>(
    null,
  );
  const [commentText, setCommentText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const comments = triage.comments ?? [];
  const openThreadsCount = comments.filter((c) => !c.resolved).length;

  async function patchTriage(payload: Record<string, unknown>) {
    setError(null);
    setBusy(true);
    try {
      const body = await fetchJson<TriageRecord>(
        `/api/v1/triage/records/${triage.triage_id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      onTriageUpdated(body);
      if (body.status === "APPROVED") {
        onApproved(body);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddComment(e: FormEvent) {
    e.preventDefault();
    if (!activeCommentPath || !commentText.trim()) return;
    setError(null);
    setBusy(true);
    try {
      const body = await fetchJson<TriageRecord>(
        `/api/v1/triage/records/${triage.triage_id}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            author: assignedPo,
            path: activeCommentPath,
            text: commentText.trim(),
          }),
        },
      );
      setCommentText("");
      setActiveCommentPath(null);
      onTriageUpdated(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setBusy(false);
    }
  }

  async function handleResolveComment(commentId: string) {
    setError(null);
    setBusy(true);
    try {
      const body = await fetchJson<TriageRecord>(
        `/api/v1/triage/records/${triage.triage_id}/comments/${commentId}/resolve`,
        { method: "PATCH" },
      );
      onTriageUpdated(body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setBusy(false);
    }
  }

  const firstFr = spec.functional_requirements[0];
  const inputKeys = firstFr ? Object.keys(firstFr.input_data) : [];
  const outputKeys = firstFr ? Object.keys(firstFr.output_data) : [];

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-lg border border-rose-800 bg-rose-950/60 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Top Control Bar */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Status
          </span>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[triage.status] ?? "border-slate-700 text-slate-300"}`}
          >
            {triage.status}
          </span>
          {triage.overridden_by_user && (
            <span className="rounded bg-amber-950/70 px-2 py-0.5 text-[11px] text-amber-300">
              Overridden
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span>Action:</span>
            <select
              className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              value={triage.action_confirmed}
              disabled={busy}
              onChange={(e) =>
                patchTriage({
                  action_confirmed: e.target.value as SuggestedAction,
                })
              }
            >
              <option value="EXTEND">EXTEND</option>
              <option value="GREENFIELD">GREENFIELD</option>
              <option value="HYBRID_INTEGRATION">HYBRID_INTEGRATION</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span>Reviewer:</span>
            <input
              type="email"
              className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
              value={assignedPo}
              onChange={(e) => setAssignedPo(e.target.value)}
              onBlur={() => {
                if (assignedPo !== triage.assigned_po) {
                  void patchTriage({ assigned_po: assignedPo });
                }
              }}
            />
          </label>
        </div>
      </section>

      {/* Split Review Canvas */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Tree / Metadata */}
        <aside className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 lg:col-span-4">
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              General Information
            </h3>
            <ul className="space-y-1 text-xs text-slate-300">
              <li>
                Submitter: <span className="text-white">{submitter.name}</span>{" "}
                ({submitter.role})
              </li>
              <li>
                Domain: <span className="text-white">{spec.domain}</span>
              </li>
              <li>
                Business Unit:{" "}
                <span className="text-white">{submitter.businessUnit}</span>
              </li>
            </ul>
          </div>

          <div className="border-t border-slate-800 pt-3">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Impacted Systems
            </h3>
            {match.impacted_systems.length === 0 ? (
              <p className="text-xs text-slate-500">Greenfield target</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {match.impacted_systems.map((sys) => (
                  <li
                    key={sys.system_id}
                    className="flex items-center justify-between rounded bg-slate-950/60 px-2.5 py-1.5"
                  >
                    <span className="font-mono text-sky-300">
                      {sys.system_id}
                    </span>
                    <span className="text-slate-400">
                      Match {Math.round(sys.relevance_score * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-slate-800 pt-3">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Scenario Checklist
            </h3>
            <ul className="space-y-1.5 text-xs">
              {spec.acceptance_criteria.map((ac, idx) => {
                const path = `/acceptance_criteria/${idx}`;
                const openForScenario = comments.filter(
                  (c) => c.path === path && !c.resolved,
                ).length;
                return (
                  <li key={ac.scenario_id} className="flex items-center gap-2">
                    <span
                      className={
                        openForScenario > 0
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }
                    >
                      {openForScenario > 0 ? "●" : "✔"}
                    </span>
                    <span className="truncate text-slate-200">{ac.title}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="space-y-4 lg:col-span-8">
          {/* Gherkin Scenarios with inline comment trigger */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="mb-3 text-sm font-semibold text-white">
              Gherkin Acceptance Criteria
            </h3>
            <div className="space-y-3">
              {spec.acceptance_criteria.map((ac, idx) => {
                const path = `/acceptance_criteria/${idx}`;
                const scenarioComments = comments.filter(
                  (c) => c.path === path,
                );
                return (
                  <div
                    key={ac.scenario_id}
                    className="group rounded-lg border border-slate-800 bg-slate-950/70 p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-sky-300">
                        {ac.scenario_id}: {ac.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveCommentPath(path)}
                        className="rounded border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300 opacity-80 hover:border-sky-500 hover:text-sky-300 group-hover:opacity-100"
                      >
                        + Comment
                      </button>
                    </div>
                    <div className="space-y-1 font-mono text-xs text-slate-300">
                      {ac.given.map((g, i) => (
                        <div key={i}>
                          <span className="text-emerald-400">Given</span> {g}
                        </div>
                      ))}
                      {ac.when.map((w, i) => (
                        <div key={i}>
                          <span className="text-sky-400">When</span> {w}
                        </div>
                      ))}
                      {ac.then.map((t, i) => (
                        <div key={i}>
                          <span className="text-purple-400">Then</span> {t}
                        </div>
                      ))}
                    </div>

                    {scenarioComments.length > 0 && (
                      <div className="mt-3 space-y-2 border-t border-slate-800 pt-2.5">
                        {scenarioComments.map((comment) => (
                          <div
                            key={comment.comment_id}
                            className={`rounded-md border p-2.5 text-xs ${
                              comment.resolved
                                ? "border-slate-800 bg-slate-900/40 text-slate-400"
                                : "border-amber-700/60 bg-amber-950/20 text-slate-200"
                            }`}
                          >
                            <div className="mb-1 flex items-center justify-between gap-2">
                              <span className="font-medium text-slate-300">
                                {comment.author}
                              </span>
                              <button
                                type="button"
                                disabled={comment.resolved || busy}
                                onClick={() =>
                                  handleResolveComment(comment.comment_id)
                                }
                                className="rounded border border-slate-700 px-2 py-0.5 text-[11px] hover:border-emerald-500 hover:text-emerald-300 disabled:opacity-50"
                              >
                                {comment.resolved
                                  ? "Resolved"
                                  : "Resolve Thread"}
                              </button>
                            </div>
                            <p>{comment.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {activeCommentPath && (
              <form
                onSubmit={handleAddComment}
                className="mt-3 flex gap-2 rounded-lg border border-sky-800/60 bg-slate-950 p-3"
              >
                <input
                  className="flex-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  placeholder={`Comment on ${activeCommentPath}...`}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded bg-sky-500 px-3 py-1.5 text-xs font-medium text-slate-950 hover:bg-sky-400"
                >
                  Post
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCommentPath(null)}
                  className="rounded border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300"
                >
                  Cancel
                </button>
              </form>
            )}
          </section>

          {/* Contract Diff Preview */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="mb-2 text-sm font-semibold text-white">
              Contract Diff Preview
            </h3>
            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-300">
              {`@@ -14,6 +14,14 @@ Contract DDL (${spec.domain})\n  "spec_id": "${spec.spec_id}",\n${inputKeys.map((k) => `+ "input_${k}": "string",`).join("\n")}\n${outputKeys.map((k) => `+ "output_${k}": "string",`).join("\n")}\n+ "latency_sla_ms": ${spec.non_functional_requirements.latency_sla_ms}`}
            </pre>
          </section>
        </div>
      </div>

      {/* Bottom Approval Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
        <div className="text-xs text-slate-300">
          Open Threads:{" "}
          <span
            className={`font-mono font-semibold ${
              openThreadsCount === 0 ? "text-emerald-400" : "text-amber-400"
            }`}
          >
            {openThreadsCount}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => patchTriage({ status: "CHANGES_REQUESTED" })}
            className="rounded-md border border-amber-700 bg-amber-950/40 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-900/50 disabled:opacity-50"
          >
            Request Changes
          </button>
          <button
            type="button"
            disabled={busy || openThreadsCount > 0}
            onClick={() => patchTriage({ status: "APPROVED" })}
            className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Approve &amp; Dispatch
          </button>
        </div>
      </footer>
    </div>
  );
}
