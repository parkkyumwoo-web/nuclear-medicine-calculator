"use client";

import { useEffect, useState } from "react";
import { NUCLIDES, DOSE_LIMITS, PATIENT_DOSE_COEFFICIENTS } from "@/data/nuclides";
import type { CalculationInput, ExaminationWithMeta, PatientInfo } from "@/types/nuclide";
import {
  calcResidualActivity,
  calcDoseRate,
  calcSafeTime,
  calcEffectiveHalfLife,
  adjustBiologicalHalfLife,
  interpolateExcretion,
  getElapsedHours,
  formatDuration,
} from "@/lib/calculator";

interface ResultDashboardProps {
  input: CalculationInput;
  examinations: ExaminationWithMeta[];
  patient: PatientInfo;
}

export default function ResultDashboard({ input, examinations, patient }: ResultDashboardProps) {
  // 초기값을 administrationTime으로 설정하여 SSR/CSR hydration 일치 보장
  const [now, setNow] = useState(() => input.administrationTime);

  // 마운트 후 현재 시각으로 업데이트 + 30초마다 실시간 갱신
  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(interval);
  }, []);

  const exam = examinations.find((e) => e.id === input.examinationId);
  if (!exam) return null;

  const nuclide = NUCLIDES[exam.nuclideId];
  const elapsed = getElapsedHours(input.administrationTime, now);
  const elapsedClamped = Math.max(0, elapsed);

  // Calculate effective half-life
  const baseBioHL = exam.biologicalHalfLifeHours;
  const adjustedBioHL =
    baseBioHL != null ? adjustBiologicalHalfLife(baseBioHL, patient) : undefined;
  const effectiveHL = calcEffectiveHalfLife(nuclide.halfLifeHours, adjustedBioHL);

  // 배설 프로파일: 있으면 물리적 반감기 + 배설 모델, 없으면 유효반감기 모델
  const doseCoeff = PATIENT_DOSE_COEFFICIENTS[exam.id];
  const excretionProfile = doseCoeff?.excretionProfile;
  const safeTimeHL = excretionProfile ? nuclide.halfLifeHours : effectiveHL;

  // 잔류 방사능: 배설 프로파일이 있으면 A₀ × (1 - excreted(t)) × (1/2)^(t/T_phys)
  let residualActivity: number;
  if (excretionProfile && excretionProfile.length > 0) {
    const excreted = interpolateExcretion(elapsedClamped, excretionProfile);
    residualActivity =
      input.administeredDoseMBq *
      (1 - excreted) *
      Math.pow(0.5, elapsedClamped / nuclide.halfLifeHours);
  } else {
    residualActivity = calcResidualActivity(
      input.administeredDoseMBq,
      elapsedClamped,
      effectiveHL,
    );
  }

  const currentDoseRate = calcDoseRate(
    nuclide.gammaConstant,
    residualActivity,
    input.distanceM,
  );

  const percentRemaining = (residualActivity / input.administeredDoseMBq) * 100;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} className="text-blue-600">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
        </svg>
        <h2 className="text-base font-semibold text-gray-800">현재 상태</h2>
      </div>

      {/* 유효반감기 표시 */}
      <div className="rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 p-4 border border-cyan-100">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-cyan-600 font-medium mb-1">유효 반감기 (T_eff)</p>
            <p className="text-xl font-bold text-cyan-800">
              {effectiveHL >= 24
                ? `${(effectiveHL / 24).toFixed(2)}일`
                : `${effectiveHL.toFixed(2)}시간`}
            </p>
          </div>
          <div className="text-right text-xs text-gray-500 space-y-0.5">
            <p>
              물리적: {nuclide.halfLifeHours >= 24
                ? `${(nuclide.halfLifeHours / 24).toFixed(1)}일`
                : `${nuclide.halfLifeHours}h`}
            </p>
            {adjustedBioHL != null && (
              <p>
                생물학적: {adjustedBioHL >= 24
                  ? `${(adjustedBioHL / 24).toFixed(1)}일`
                  : `${adjustedBioHL.toFixed(1)}h`}
                {baseBioHL !== adjustedBioHL && (
                  <span className="text-cyan-500"> (보정)</span>
                )}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 경과 시간 */}
      <div className="rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 p-4 border border-blue-100">
        <p className="text-xs text-blue-600 font-medium">투여 후 경과 시간</p>
        <p className="text-2xl font-bold text-blue-800">
          {formatDuration(elapsedClamped)}
        </p>
      </div>

      {/* 잔류 방사능 + 선량률 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-white p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">잔류 방사능</p>
          <p className="text-xl font-bold text-gray-800">
            {residualActivity.toFixed(1)}{" "}
            <span className="text-sm font-normal text-gray-500">MBq</span>
          </p>
          <div className="mt-2 h-1.5 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-500"
              style={{ width: `${Math.min(percentRemaining, 100)}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-gray-400">{percentRemaining.toFixed(1)}% 잔류</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-500 mb-1">현재 선량률 ({input.distanceM}m)</p>
          <p className="text-xl font-bold text-gray-800">
            {currentDoseRate.toFixed(2)}{" "}
            <span className="text-sm font-normal text-gray-500">&micro;Sv/h</span>
          </p>
        </div>
      </div>

      {/* 대상별 안전 시점 */}
      <div className="flex items-center gap-2 pt-2">
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} className="text-green-600">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
        <h3 className="text-sm font-semibold text-gray-700">대상별 안전 복귀 시점</h3>
      </div>

      <div className="space-y-2">
        {DOSE_LIMITS.map((limit) => {
          const safeTime = calcSafeTime(
            input.administeredDoseMBq,
            nuclide.gammaConstant,
            limit.doseRateLimit,
            input.distanceM,
            safeTimeHL,
            excretionProfile,
          );

          const remainingHours = safeTime - elapsedClamped;
          const isSafe = remainingHours <= 0;

          const safeDate = new Date(
            input.administrationTime.getTime() + safeTime * 3600_000,
          );

          return (
            <div
              key={limit.id}
              className={`rounded-xl p-4 border transition-all duration-300 ${
                isSafe
                  ? "border-green-200 bg-green-50 animate-pulse-glow"
                  : "border-orange-200 bg-orange-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800 text-sm">{limit.label}</p>
                  <p className="text-xs text-gray-500">
                    기준: {limit.doseRateLimit} &micro;Sv/h
                  </p>
                </div>
                <div className="text-right">
                  {isSafe ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                      안전
                    </span>
                  ) : (
                    <div>
                      <p className="text-sm font-semibold text-orange-700">
                        {formatDuration(remainingHours)} 후
                      </p>
                      <p className="text-xs text-gray-500">
                        {safeDate.toLocaleString("ko-KR", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
