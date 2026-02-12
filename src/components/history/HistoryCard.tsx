"use client";

import SafetyBadge from "@/components/shared/SafetyBadge";
import type { CalculationData } from "@/types/session";

interface HistoryCardProps {
  calculation: CalculationData;
  now: Date;
  onClick: () => void;
  onDelete: () => void;
}

export default function HistoryCard({ calculation, now, onClick, onDelete }: HistoryCardProps) {
  const allSafe = calculation.safetyResults.every(
    (sr) => now >= new Date(sr.safeAt),
  );

  const adminTime = new Date(calculation.administrationTime);
  const dateStr = adminTime.toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] card-hover">
      <button onClick={onClick} className="w-full text-left">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold">{calculation.nuclideSymbol}</span>
            <span className="text-sm font-semibold">{calculation.examinationName}</span>
          </div>
          <SafetyBadge isSafe={allSafe} />
        </div>

        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          <span>{dateStr}</span>
          <span>{calculation.administeredDoseMBq} MBq</span>
          <span>{calculation.safetyResults.length}명</span>
        </div>

        {!allSafe && (
          <div className="mt-2 space-y-1">
            {calculation.safetyResults
              .filter((sr) => now < new Date(sr.safeAt))
              .slice(0, 2)
              .map((sr) => (
                <div key={sr.id} className="text-xs text-amber-600 dark:text-amber-400">
                  {sr.familyMemberNickname}:{" "}
                  {new Date(sr.safeAt).toLocaleTimeString("ko-KR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  에 안전
                </div>
              ))}
          </div>
        )}
      </button>

      <div className="mt-2 flex justify-end">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="text-[10px] text-red-400 hover:text-red-500 transition-colors"
        >
          삭제
        </button>
      </div>
    </div>
  );
}
