"use client";

import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { NUCLIDES, DOSE_LIMITS, PATIENT_DOSE_COEFFICIENTS } from "@/data/nuclides";
import { generateDecayCurve, calcSafeTime } from "@/lib/calculator";
import type { CalculationData } from "@/types/session";

const LIMIT_COLORS: Record<string, string> = {
  "general-public": "#f59e0b",
  "pregnant-child": "#ef4444",
  caregiver: "#22c55e",
};

interface DecayChartSectionProps {
  calculation: CalculationData;
}

export default function DecayChartSection({ calculation }: DecayChartSectionProps) {
  const [expanded, setExpanded] = useState(false);

  const nuclide = NUCLIDES[calculation.nuclideId];
  const doseCoeff = PATIENT_DOSE_COEFFICIENTS[calculation.examinationId];
  const excretionProfile = doseCoeff?.excretionProfile;
  const curveHL = excretionProfile?.length ? nuclide.halfLifeHours : calculation.effectiveHalfLifeH;

  const { data, totalHours } = useMemo(() => {
    const maxSafeTime = Math.max(
      ...DOSE_LIMITS.map((limit) =>
        calcSafeTime(
          calculation.administeredDoseMBq,
          nuclide.gammaConstant,
          limit.doseRateLimit,
          calculation.distanceM,
          curveHL,
          excretionProfile,
        ),
      ),
    );

    const total = Math.max(maxSafeTime * 1.2, calculation.effectiveHalfLifeH * 3);

    const chartData = generateDecayCurve(
      calculation.administeredDoseMBq,
      curveHL,
      nuclide.gammaConstant,
      calculation.distanceM,
      total,
      120,
      excretionProfile,
    );

    return { data: chartData, totalHours: total };
  }, [calculation, nuclide, curveHL, excretionProfile]);

  function formatXAxis(hours: number): string {
    if (totalHours > 48) return `${(hours / 24).toFixed(0)}d`;
    return `${hours.toFixed(0)}h`;
  }

  return (
    <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)]">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <h3 className="text-sm font-bold flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--primary)" strokeWidth="1.5">
            <path d="M2 12l4-5 3 3 5-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          감쇠 곡선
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

      {expanded && (
        <div className="mt-3 animate-[fadeIn_200ms_ease-out]">
          <p className="text-xs text-[var(--text-secondary)] mb-2">
            {nuclide.symbol} | 유효 T\u00BD = {calculation.effectiveHalfLifeH.toFixed(2)}h | {calculation.distanceM}m 거리
          </p>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--card-border)" />
                <XAxis
                  dataKey="timeHours"
                  tickFormatter={formatXAxis}
                  tick={{ fontSize: 10 }}
                />
                <YAxis
                  yAxisId="dose"
                  tick={{ fontSize: 10 }}
                  label={{
                    value: "\u00B5Sv/h",
                    angle: -90,
                    position: "insideLeft",
                    style: { fontSize: 10 },
                  }}
                />
                <Tooltip
                  formatter={((value?: number, name?: string) => {
                    if (value == null) return ["-", name ?? ""];
                    if (name === "\uC120\uB7C9\uB960") return [`${value.toFixed(3)} \u00B5Sv/h`, name];
                    return [String(value), name ?? ""];
                  }) as never}
                  labelFormatter={(label) => {
                    const h = Number(label);
                    return `${h.toFixed(1)}\uC2DC\uAC04`;
                  }}
                />
                <Legend verticalAlign="top" height={30} />

                <Line
                  yAxisId="dose"
                  type="monotone"
                  dataKey="doseRateUsvH"
                  name="\uC120\uB7C9\uB960"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                />

                {DOSE_LIMITS.map((limit) => (
                  <ReferenceLine
                    key={limit.id}
                    yAxisId="dose"
                    y={limit.doseRateLimit}
                    stroke={LIMIT_COLORS[limit.id] || "#9ca3af"}
                    strokeDasharray="5 5"
                    label={{
                      value: `${limit.label} (${limit.doseRateLimit})`,
                      position: "right",
                      fill: LIMIT_COLORS[limit.id] || "#9ca3af",
                      fontSize: 8,
                    }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
