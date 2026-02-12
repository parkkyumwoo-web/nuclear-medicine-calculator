"use client";

import { NUCLIDES } from "@/data/nuclides";
import type { Examination } from "@/types/nuclide";

interface ExamCardProps {
  exam: Examination;
  selected: boolean;
  onSelect: () => void;
}

export default function ExamCard({ exam, selected, onSelect }: ExamCardProps) {
  const nuclide = NUCLIDES[exam.nuclideId];

  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
        selected
          ? "border-[var(--primary)] bg-blue-50 dark:bg-blue-900/20 shadow-md scale-[1.02]"
          : "border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--primary)]/50 card-hover"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
            selected
              ? "bg-[var(--primary)] text-white"
              : "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400"
          }`}
        >
          {nuclide?.symbol || "?"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm leading-tight">{exam.name}</div>
          <div className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">
            {exam.description}
          </div>
          <div className="flex items-center gap-3 mt-2 text-[10px] text-[var(--text-secondary)]">
            <span>기본 {exam.defaultDoseMBq} MBq</span>
            {nuclide && <span>반감기 {nuclide.halfLifeHours}h</span>}
          </div>
        </div>
        {selected && (
          <div className="w-5 h-5 rounded-full bg-[var(--primary)] flex items-center justify-center shrink-0">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 6l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        )}
      </div>
    </button>
  );
}
