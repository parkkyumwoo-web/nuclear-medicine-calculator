"use client";

import { useMemo } from "react";
import {
  calcResidualActivity,
  calcDoseRate,
  getElapsedHours,
  formatDuration,
} from "@/lib/calculator";
import { NUCLIDES, PATIENT_DOSE_COEFFICIENTS } from "@/data/nuclides";
import { interpolateExcretion } from "@/lib/calculator";
import ProgressBar from "@/components/shared/ProgressBar";
import type { CalculationData } from "@/types/session";

interface BodyStatusCardProps {
  calculation: CalculationData;
  now: Date;
}

export default function BodyStatusCard({ calculation, now }: BodyStatusCardProps) {
  const nuclide = NUCLIDES[calculation.nuclideId];
  const doseCoeff = PATIENT_DOSE_COEFFICIENTS[calculation.examinationId];
  const adminTime = new Date(calculation.administrationTime);
  const elapsed = getElapsedHours(adminTime, now);

  const { residualActivity, doseRate, retainedPercent } = useMemo(() => {
    const excretionProfile = doseCoeff?.excretionProfile;
    const hasExcretion = excretionProfile && excretionProfile.length > 0;

    let activity: number;
    if (hasExcretion) {
      const excreted = interpolateExcretion(elapsed, excretionProfile);
      activity = calculation.administeredDoseMBq * (1 - excreted) * Math.pow(0.5, elapsed / nuclide.halfLifeHours);
    } else {
      activity = calcResidualActivity(
        calculation.administeredDoseMBq,
        elapsed,
        calculation.effectiveHalfLifeH,
      );
    }

    const rate = calcDoseRate(nuclide.gammaConstant, activity, calculation.distanceM);
    const retained = (activity / calculation.administeredDoseMBq) * 100;

    return {
      residualActivity: activity,
      doseRate: rate,
      retainedPercent: Math.max(0, Math.min(100, retained)),
    };
  }, [calculation, nuclide, doseCoeff, elapsed]);

  return (
    <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          내 몸 상태
        </h3>
        <span className="text-xs text-[var(--text-secondary)]">
          경과: {formatDuration(elapsed)}
        </span>
      </div>

      {/* 잔류 방사능 프로그레스바 */}
      <ProgressBar
        value={retainedPercent}
        color={retainedPercent > 50 ? "#ef4444" : retainedPercent > 20 ? "#f59e0b" : "#22c55e"}
        showLabel
        label="잔류 방사능"
      />

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="text-center p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="text-lg font-bold tabular-nums">
            {residualActivity >= 1
              ? `${residualActivity.toFixed(1)}`
              : `${(residualActivity * 1000).toFixed(0)}`}
          </div>
          <div className="text-[10px] text-[var(--text-secondary)]">
            {residualActivity >= 1 ? "MBq" : "kBq"} 잔류
          </div>
        </div>
        <div className="text-center p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="text-lg font-bold tabular-nums">
            {doseRate.toFixed(2)}
          </div>
          <div className="text-[10px] text-[var(--text-secondary)]">
            uSv/h ({calculation.distanceM}m)
          </div>
        </div>
      </div>

      <div className="mt-2 text-[10px] text-[var(--text-secondary)] text-center">
        {calculation.nuclideSymbol} {calculation.examinationName} | 투여: {calculation.administeredDoseMBq} MBq
      </div>
    </div>
  );
}
