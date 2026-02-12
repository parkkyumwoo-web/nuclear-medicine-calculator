"use client";

interface WizardProgressProps {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}

export default function WizardProgress({ currentStep, totalSteps, labels }: WizardProgressProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-3">
      {Array.from({ length: totalSteps }, (_, i) => {
        const step = i + 1;
        const isActive = step === currentStep;
        const isCompleted = step < currentStep;

        return (
          <div key={step} className="flex items-center gap-2 flex-1">
            <div className="flex items-center gap-2 flex-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                  isCompleted
                    ? "bg-emerald-500 text-white"
                    : isActive
                      ? "bg-[var(--primary)] text-white scale-110"
                      : "bg-[var(--card-border)] text-[var(--text-secondary)]"
                }`}
              >
                {isCompleted ? (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M3.5 7l2.5 2.5L10.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  step
                )}
              </div>
              <span
                className={`text-xs whitespace-nowrap ${
                  isActive ? "font-semibold text-[var(--foreground)]" : "text-[var(--text-secondary)]"
                }`}
              >
                {labels[i]}
              </span>
            </div>
            {i < totalSteps - 1 && (
              <div
                className={`h-0.5 flex-1 rounded ${
                  isCompleted ? "bg-emerald-500" : "bg-[var(--card-border)]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
