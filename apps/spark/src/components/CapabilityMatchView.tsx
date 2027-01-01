import type { CapabilityMatchResult, SuggestedAction } from "@atlas/schemas";

interface CapabilityMatchViewProps {
  match: CapabilityMatchResult;
  onProceedToTriage: () => void;
}

const ACTION_BADGE_STYLES: Record<SuggestedAction, string> = {
  EXTEND: "border-emerald-500/50 bg-emerald-500/20 text-emerald-300",
  HYBRID_INTEGRATION: "border-amber-500/50 bg-amber-500/20 text-amber-300",
  GREENFIELD: "border-sky-500/50 bg-sky-500/20 text-sky-300",
};

const RISK_BADGE_STYLES: Record<string, string> = {
  CRITICAL: "text-rose-300 bg-rose-950/60 border-rose-800",
  HIGH: "text-amber-300 bg-amber-950/60 border-amber-800",
  MEDIUM: "text-sky-300 bg-sky-950/60 border-sky-800",
  LOW: "text-emerald-300 bg-emerald-950/60 border-emerald-800",
};

export function CapabilityMatchView({
  match,
  onProceedToTriage,
}: CapabilityMatchViewProps) {
  const confidencePct = Math.round(match.confidence_score * 100);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Recommended Action
            </span>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${ACTION_BADGE_STYLES[match.suggested_action]}`}
            >
              {match.suggested_action}
            </span>
          </div>

          <div className="min-w-[200px] flex-1 sm:max-w-xs">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Match Confidence: {confidencePct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-sky-500 transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.max(0, confidencePct))}%`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="mb-2 text-sm font-semibold text-white">
          Matching Rationale
        </h2>
        <p className="text-sm leading-relaxed text-slate-300">
          {match.rationale}
        </p>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="mb-3 text-sm font-semibold text-white">
          Impacted Systems
        </h2>
        {match.impacted_systems.length === 0 ? (
          <p className="text-sm text-slate-400">
            No existing systems matched above threshold; greenfield implementation
            recommended.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2 pr-4 font-medium">System ID</th>
                  <th className="py-2 pr-4 font-medium">Relevance</th>
                  <th className="py-2 pr-4 font-medium">Matched Capabilities</th>
                  <th className="py-2 pr-4 font-medium">Modification Scope</th>
                  <th className="py-2 font-medium">Risk Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {match.impacted_systems.map((sys) => (
                  <tr key={sys.system_id}>
                    <td className="py-2.5 pr-4 font-mono text-sky-300">
                      {sys.system_id}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">
                      {Math.round(sys.relevance_score * 100)}%
                    </td>
                    <td className="py-2.5 pr-4">
                      {sys.matched_capabilities.join(", ")}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-slate-300">
                      {sys.modification_scope}
                    </td>
                    <td className="py-2.5">
                      {sys.risk_level ? (
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-medium ${RISK_BADGE_STYLES[sys.risk_level] ?? "border-slate-700 text-slate-300"}`}
                        >
                          {sys.risk_level}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onProceedToTriage}
          className="rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          Proceed to PO Triage
        </button>
      </div>
    </div>
  );
}
