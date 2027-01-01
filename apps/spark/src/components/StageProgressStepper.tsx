export type IntakeStepState =
  | "INITIAL"
  | "IN_INTERROGATION"
  | "EVALUATING_COMPLETENESS"
  | "NEEDS_CLARIFICATION"
  | "SPEC_READY"
  | "ESCALATED_HUMAN_TRIAGE";

export type ActiveStageNumber = 1 | 2 | 3 | 4 | 5;

export interface StageStep {
  number: ActiveStageNumber;
  label: string;
}

export const PIPELINE_STEPS: readonly StageStep[] = [
  { number: 1, label: "Ingestion" },
  { number: 2, label: "Interrogation" },
  { number: 3, label: "Capability Matching" },
  { number: 4, label: "PO Triage" },
  { number: 5, label: "Agent Handoff" },
];

export function getActiveStepNumber(state: IntakeStepState): 1 | 2 {
  if (state === "INITIAL") {
    return 1;
  }
  return 2;
}

interface StageProgressStepperProps {
  state: IntakeStepState;
  activeStepOverride?: ActiveStageNumber;
}

export function StageProgressStepper({
  state,
  activeStepOverride,
}: StageProgressStepperProps) {
  const activeStep = activeStepOverride ?? getActiveStepNumber(state);

  return (
    <nav aria-label="Atlas pipeline stages" className="mb-6">
      <ol className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
        {PIPELINE_STEPS.map((step, idx) => {
          const isCompleted = step.number < activeStep;
          const isActive = step.number === activeStep;
          const isUpcoming = step.number > activeStep;

          return (
            <li
              key={step.number}
              className="flex min-w-[130px] flex-1 items-center gap-2.5"
            >
              <span
                aria-current={isActive ? "step" : undefined}
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                  isCompleted
                    ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-300"
                    : isActive
                      ? "border-sky-400 bg-sky-500/20 text-sky-300 ring-2 ring-sky-500/30"
                      : "border-slate-700 bg-slate-900 text-slate-500"
                }`}
              >
                {isCompleted ? (
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.5 8.5L6.5 11.5L12.5 4.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  step.number
                )}
              </span>

              <span
                className={`text-xs font-medium ${
                  isCompleted
                    ? "text-emerald-300"
                    : isActive
                      ? "text-sky-300"
                      : isUpcoming
                        ? "text-slate-500"
                        : "text-slate-400"
                }`}
              >
                {step.label}
              </span>

              {idx < PIPELINE_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`ml-auto hidden h-px flex-1 sm:block ${
                    isCompleted ? "bg-emerald-500/40" : "bg-slate-800"
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
