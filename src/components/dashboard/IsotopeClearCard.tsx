"use client";

import { useMemo, useState } from "react";
import { calcResidualActivity, getElapsedHours, formatDuration } from "@/lib/calculator";
import { NUCLIDES, PATIENT_DOSE_COEFFICIENTS } from "@/data/nuclides";
import { interpolateExcretion } from "@/lib/calculator";
import type { CalculationData } from "@/types/session";

interface IsotopeClearCardProps {
  calculation: CalculationData;
  now: Date;
}

export default function IsotopeClearCard({ calculation, now }: IsotopeClearCardProps) {
  const [expanded, setExpanded] = useState(false);
  const nuclide = NUCLIDES[calculation.nuclideId];
  const doseCoeff = PATIENT_DOSE_COEFFICIENTS[calculation.examinationId];
  const adminTime = new Date(calculation.administrationTime);
  const elapsed = getElapsedHours(adminTime, now);

  // 실질적으로 무시 가능한 수준 (초기 활동도의 0.1% 이하)까지 소요 시간
  const clearanceInfo = useMemo(() => {
    const threshold = 0.001; // 0.1%
    const excretionProfile = doseCoeff?.excretionProfile;
    const hasExcretion = excretionProfile && excretionProfile.length > 0;

    // binary search로 clearance time 찾기
    let lo = 0;
    let hi = calculation.effectiveHalfLifeH * 20; // 넉넉하게 잡기

    while (hi - lo > 0.1) {
      const mid = (lo + hi) / 2;
      let fraction: number;
      if (hasExcretion) {
        const excreted = interpolateExcretion(mid, excretionProfile);
        fraction = (1 - excreted) * Math.pow(0.5, mid / nuclide.halfLifeHours);
      } else {
        fraction = Math.pow(0.5, mid / calculation.effectiveHalfLifeH);
      }

      if (fraction > threshold) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const clearTimeH = hi;
    const clearAt = new Date(adminTime.getTime() + clearTimeH * 60 * 60 * 1000);
    const remainingH = Math.max(0, clearTimeH - elapsed);
    const isCleared = elapsed >= clearTimeH;

    return { clearTimeH, clearAt, remainingH, isCleared };
  }, [calculation, nuclide, doseCoeff, adminTime, elapsed]);

  return (
    <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)]">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <h3 className="text-sm font-bold flex items-center gap-2">
          {clearanceInfo.isCleared ? (
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
          )}
          체내 소멸 시점
        </h3>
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

      <div className="mt-2">
        {clearanceInfo.isCleared ? (
          <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
            방사성 동위원소가 실질적으로 소멸되었습니다
          </p>
        ) : (
          <p className="text-sm">
            완전 소멸 예상: <span className="font-semibold">{formatDuration(clearanceInfo.remainingH)}</span> 후{" "}
            <span className="text-xs text-[var(--text-secondary)]">
              ({clearanceInfo.clearAt.toLocaleString("ko-KR", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })})
            </span>
          </p>
        )}
      </div>

      {expanded && (
        <div className="mt-3 text-xs text-[var(--text-secondary)] animate-[fadeIn_200ms_ease-out]">
          <p>
            {calculation.nuclideSymbol} 유효반감기: {calculation.effectiveHalfLifeH.toFixed(2)}시간
          </p>
          <p className="mt-1">
            체내 활동도가 초기 투여량의 0.1% 이하로 감소하는 시점을 기준으로 합니다.
          </p>
        </div>
      )}
    </div>
  );
}
