"use client";

import { useState } from "react";
import { DOSE_COMPARISONS } from "@/data/nuclides";

interface DoseComparisonCardProps {
  effectiveDoseMSv: number;
}

export default function DoseComparisonCard({ effectiveDoseMSv }: DoseComparisonCardProps) {
  const [expanded, setExpanded] = useState(false);

  const chestXrayEquiv = effectiveDoseMSv / 0.02;
  const naturalDayEquiv = effectiveDoseMSv / 0.0066;

  return (
    <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)]">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <h3 className="text-sm font-bold">선량 비교</h3>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className={`transition-transform ${expanded ? "rotate-180" : ""}`}
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>

      <div className="mt-2 flex gap-3 text-center">
        <div className="flex-1 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="text-base font-bold">{effectiveDoseMSv.toFixed(1)}</div>
          <div className="text-[10px] text-[var(--text-secondary)]">mSv 유효선량</div>
        </div>
        <div className="flex-1 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="text-base font-bold">{Math.round(chestXrayEquiv)}</div>
          <div className="text-[10px] text-[var(--text-secondary)]">흉부 X-ray 환산</div>
        </div>
        <div className="flex-1 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="text-base font-bold">{Math.round(naturalDayEquiv)}</div>
          <div className="text-[10px] text-[var(--text-secondary)]">자연방사선(일)</div>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 space-y-2 animate-[fadeIn_200ms_ease-out]">
          {DOSE_COMPARISONS.map((comp) => {
            const ratio = effectiveDoseMSv / comp.doseMSv;
            const barWidth = Math.min(100, (comp.doseMSv / Math.max(effectiveDoseMSv, 10)) * 100);

            return (
              <div key={comp.label} className="text-xs">
                <div className="flex justify-between mb-0.5">
                  <span>{comp.label}</span>
                  <span className="text-[var(--text-secondary)]">{comp.doseMSv} mSv</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-400"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                {ratio > 1 && (
                  <div className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                    이번 검사의 약 {ratio.toFixed(1)}배
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
