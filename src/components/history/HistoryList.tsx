"use client";

import HistoryCard from "./HistoryCard";
import type { CalculationData } from "@/types/session";

interface HistoryListProps {
  calculations: CalculationData[];
  now: Date;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function HistoryList({ calculations, now, onSelect, onDelete }: HistoryListProps) {
  if (calculations.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">아직 계산 이력이 없습니다</p>
        <p className="text-xs text-[var(--text-secondary)] mt-1">새 계산을 시작해보세요</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {calculations.map((calc) => (
        <HistoryCard
          key={calc.id}
          calculation={calc}
          now={now}
          onClick={() => onSelect(calc.id)}
          onDelete={() => onDelete(calc.id)}
        />
      ))}
    </div>
  );
}
