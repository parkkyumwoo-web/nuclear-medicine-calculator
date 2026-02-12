"use client";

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
import type { CalculationInput, ExaminationWithMeta, PatientInfo } from "@/types/nuclide";
import {
  generateDecayCurve,
  calcSafeTime,
  calcEffectiveHalfLife,
  adjustBiologicalHalfLife,
} from "@/lib/calculator";

interface DecayChartProps {
  input: CalculationInput;
  examinations: ExaminationWithMeta[];
  patient: PatientInfo;
}

const LIMIT_COLORS: Record<string, string> = {
  "general-public": "#f59e0b",
  "pregnant-child": "#ef4444",
  caregiver: "#22c55e",
};

export default function DecayChart({ input, examinations, patient }: DecayChartProps) {
  const exam = examinations.find((e) => e.id === input.examinationId);
  if (!exam) return null;

  const nuclide = NUCLIDES[exam.nuclideId];

  // Effective half-life
  const baseBioHL = exam.biologicalHalfLifeHours;
  const adjustedBioHL =
    baseBioHL != null ? adjustBiologicalHalfLife(baseBioHL, patient) : undefined;
  const effectiveHL = calcEffectiveHalfLife(nuclide.halfLifeHours, adjustedBioHL);

  // 배설 프로파일: 있으면 물리적 반감기 + 배설 모델, 없으면 유효반감기 모델
  const doseCoeff = PATIENT_DOSE_COEFFICIENTS[exam.id];
  const excretionProfile = doseCoeff?.excretionProfile;
  const curveHL = excretionProfile ? nuclide.halfLifeHours : effectiveHL;

  // 가장 긴 안전 시점의 1.2배를 그래프 범위로 설정
  const maxSafeTime = Math.max(
    ...DOSE_LIMITS.map((limit) =>
      calcSafeTime(
        input.administeredDoseMBq,
        nuclide.gammaConstant,
        limit.doseRateLimit,
        input.distanceM,
        curveHL,
        excretionProfile,
      ),
    ),
  );

  const totalHours = Math.max(maxSafeTime * 1.2, effectiveHL * 3);

  const data = generateDecayCurve(
    input.administeredDoseMBq,
    curveHL,
    nuclide.gammaConstant,
    input.distanceM,
    totalHours,
    120,
    excretionProfile,
  );

  // X축 레이블 포맷
  function formatXAxis(hours: number): string {
    if (totalHours > 48) {
      return `${(hours / 24).toFixed(0)}d`;
    }
    return `${hours.toFixed(0)}h`;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} className="text-blue-600">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
        </svg>
        <h2 className="text-base font-semibold text-gray-800">방사능 감쇠 곡선</h2>
      </div>
      <p className="text-xs text-gray-400">
        {nuclide.symbol} | 유효 T½ = {effectiveHL.toFixed(2)}h | {input.distanceM}m 거리
      </p>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="timeHours"
              tickFormatter={formatXAxis}
              label={{
                value: totalHours > 48 ? "시간 (일)" : "시간 (h)",
                position: "insideBottom",
                offset: -3,
                style: { fontSize: 12, fill: "#6b7280" },
              }}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              yAxisId="dose"
              label={{
                value: "µSv/h",
                angle: -90,
                position: "insideLeft",
                style: { fontSize: 12, fill: "#6b7280" },
              }}
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              formatter={((value?: number, name?: string) => {
                if (value == null) return ["-", name ?? ""];
                if (name === "선량률") return [`${value.toFixed(3)} µSv/h`, name];
                return [String(value), name ?? ""];
              }) as never}
              labelFormatter={(label) => {
                const h = Number(label);
                return `${h.toFixed(1)}시간 (${(h / 24).toFixed(1)}일)`;
              }}
            />
            <Legend verticalAlign="top" height={36} />

            {/* 선량률 곡선 */}
            <Line
              yAxisId="dose"
              type="monotone"
              dataKey="doseRateUsvH"
              name="선량률"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
            />

            {/* 기준선 */}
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
                  fontSize: 9,
                }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
