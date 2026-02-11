"use client";

import { useEffect, useState } from "react";
import { NUCLIDES, PATIENT_DOSE_COEFFICIENTS, DOSE_COMPARISONS } from "@/data/nuclides";
import type { CalculationInput, ExaminationWithMeta, PatientInfo, DoseSafetyLevel } from "@/types/nuclide";
import {
  calcPatientEffectiveDose,
  calcPatientOrganDose,
  calcRetainedFraction,
  getDoseSafetyLevel,
  calcEffectiveHalfLife,
  adjustBiologicalHalfLife,
  getElapsedHours,
} from "@/lib/calculator";

interface PatientDoseCardProps {
  input: CalculationInput;
  examinations: ExaminationWithMeta[];
  patient: PatientInfo;
}

const SAFETY_STYLES: Record<DoseSafetyLevel, {
  bg: string;
  border: string;
  text: string;
  badge: string;
  badgeText: string;
  label: string;
  barColor: string;
}> = {
  safe: {
    bg: "bg-gradient-to-r from-green-50 to-emerald-50",
    border: "border-green-200",
    text: "text-green-800",
    badge: "bg-green-100",
    badgeText: "text-green-700",
    label: "안전",
    barColor: "from-green-400 to-emerald-500",
  },
  low: {
    bg: "bg-gradient-to-r from-blue-50 to-cyan-50",
    border: "border-blue-200",
    text: "text-blue-800",
    badge: "bg-blue-100",
    badgeText: "text-blue-700",
    label: "낮음",
    barColor: "from-blue-400 to-cyan-500",
  },
  moderate: {
    bg: "bg-gradient-to-r from-yellow-50 to-amber-50",
    border: "border-yellow-200",
    text: "text-yellow-800",
    badge: "bg-yellow-100",
    badgeText: "text-yellow-700",
    label: "보통",
    barColor: "from-yellow-400 to-amber-500",
  },
  high: {
    bg: "bg-gradient-to-r from-orange-50 to-red-50",
    border: "border-orange-200",
    text: "text-orange-800",
    badge: "bg-orange-100",
    badgeText: "text-orange-700",
    label: "높음",
    barColor: "from-orange-400 to-red-500",
  },
  "very-high": {
    bg: "bg-gradient-to-r from-red-50 to-rose-50",
    border: "border-red-300",
    text: "text-red-800",
    badge: "bg-red-100",
    badgeText: "text-red-700",
    label: "매우 높음",
    barColor: "from-red-500 to-rose-600",
  },
};

export default function PatientDoseCard({ input, examinations, patient }: PatientDoseCardProps) {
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
  const doseCoeff = PATIENT_DOSE_COEFFICIENTS[exam.id];

  // 선량 계수 데이터가 없으면 표시하지 않음
  if (!doseCoeff) return null;

  const elapsed = Math.max(0, getElapsedHours(input.administrationTime, now));

  // 유효반감기
  const baseBioHL = exam.biologicalHalfLifeHours;
  const adjustedBioHL =
    baseBioHL != null ? adjustBiologicalHalfLife(baseBioHL, patient) : undefined;
  const effectiveHL = calcEffectiveHalfLife(nuclide.halfLifeHours, adjustedBioHL);

  // 환자 본인 선량
  const effectiveDose = calcPatientEffectiveDose(input.administeredDoseMBq, doseCoeff.effectiveDosePerMBq);
  const organDose = calcPatientOrganDose(input.administeredDoseMBq, doseCoeff.organDosePerMBq);
  const safetyLevel = getDoseSafetyLevel(effectiveDose);
  const style = SAFETY_STYLES[safetyLevel];

  // 현재 체내 잔류 비율
  const retainedFraction = calcRetainedFraction(elapsed, effectiveHL, doseCoeff.excretionProfile);
  const excretedPercent = (1 - retainedFraction) * 100;
  const retainedPercent = retainedFraction * 100;

  // 비교 선량
  const chestXrayEquiv = effectiveDose / 0.02;
  const bgDaysEquiv = effectiveDose / 0.0066;

  return (
    <div className="space-y-4">
      {/* 섹션 제목 */}
      <div className="flex items-center gap-2">
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} className="text-purple-600">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        </svg>
        <h2 className="text-base font-semibold text-gray-800">본인 피폭선량 (ICRP 128)</h2>
      </div>

      {/* 유효선량 + 안전등급 카드 */}
      <div className={`rounded-xl p-4 border transition-all duration-300 ${style.bg} ${style.border}`}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">유효선량 (Effective Dose)</p>
            <p className={`text-2xl font-bold ${style.text}`}>
              {effectiveDose < 0.1
                ? `${(effectiveDose * 1000).toFixed(0)} µSv`
                : `${effectiveDose.toFixed(2)} mSv`}
            </p>
          </div>
          <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-sm font-semibold ${style.badge} ${style.badgeText}`}>
            {safetyLevel === "safe" && (
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} className="mr-1">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            )}
            {safetyLevel === "very-high" && (
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} className="mr-1">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            )}
            {style.label}
          </span>
        </div>

        {/* 선량 등급 바 */}
        <div className="relative h-3 rounded-full bg-gray-100 overflow-hidden">
          <div className="absolute inset-0 flex">
            <div className="w-[10%] bg-green-300 opacity-60" />
            <div className="w-[20%] bg-blue-300 opacity-60" />
            <div className="w-[20%] bg-yellow-300 opacity-60" />
            <div className="w-[25%] bg-orange-300 opacity-60" />
            <div className="w-[25%] bg-red-300 opacity-60" />
          </div>
          <div
            className="absolute top-0 bottom-0 w-1 bg-gray-800 rounded-full shadow-sm transition-all duration-500"
            style={{
              left: `${Math.min(
                effectiveDose < 1
                  ? (effectiveDose / 1) * 10
                  : effectiveDose < 3
                  ? 10 + ((effectiveDose - 1) / 2) * 20
                  : effectiveDose < 10
                  ? 30 + ((effectiveDose - 3) / 7) * 20
                  : effectiveDose < 50
                  ? 50 + ((effectiveDose - 10) / 40) * 25
                  : 75 + Math.min(((effectiveDose - 50) / 200) * 25, 24),
                99
              )}%`,
            }}
          />
        </div>
        <div className="flex justify-between mt-1 text-[10px] text-gray-400">
          <span>0</span>
          <span>1</span>
          <span>3</span>
          <span>10</span>
          <span>50 mSv</span>
        </div>
      </div>

      {/* 장기 선량 */}
      <div className="rounded-xl bg-white p-4 border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 mb-1">주요 피폭장기 ({doseCoeff.criticalOrgan})</p>
            <p className="text-xl font-bold text-gray-800">
              {organDose < 1
                ? `${(organDose * 1000).toFixed(0)} µGy`
                : `${organDose.toFixed(1)} mGy`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 mb-1">선량 계수</p>
            <p className="text-sm font-medium text-gray-600">
              {doseCoeff.organDosePerMBq} mGy/MBq
            </p>
          </div>
        </div>
      </div>

      {/* 배설/잔류 현황 */}
      <div className="rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 p-4 border border-violet-100">
        <p className="text-xs text-violet-600 font-medium mb-2">체내 잔류 vs 배설 현황</p>
        <div className="flex items-center gap-3 mb-2">
          {/* 잔류 바 */}
          <div className="flex-1 h-5 rounded-full bg-gray-100 overflow-hidden relative">
            <div
              className="h-full rounded-l-full bg-gradient-to-r from-violet-400 to-purple-500 transition-all duration-500 flex items-center justify-end"
              style={{ width: `${Math.max(retainedPercent, 2)}%` }}
            >
              {retainedPercent > 15 && (
                <span className="text-[10px] text-white font-medium pr-1.5">
                  {retainedPercent.toFixed(1)}%
                </span>
              )}
            </div>
            {excretedPercent > 15 && (
              <div className="absolute right-2 top-0 h-full flex items-center">
                <span className="text-[10px] text-gray-500 font-medium">
                  {excretedPercent.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-violet-400 to-purple-500" />
            <span className="text-gray-600">체내 잔류</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-gray-200" />
            <span className="text-gray-600">배설 (소변 등)</span>
          </div>
        </div>

        {/* 유효반감기와 배설의 관계 설명 */}
        <div className="mt-3 p-2.5 rounded-lg bg-white/60 text-xs text-gray-600 leading-relaxed">
          <p>
            <span className="font-semibold text-violet-700">유효반감기 ({effectiveHL.toFixed(1)}h)</span>
            {" = 물리적 붕괴 + 생물학적 배설의 결합 효과."}
          </p>
          <p className="mt-1">
            물리적 반감기({nuclide.halfLifeHours >= 24
              ? `${(nuclide.halfLifeHours / 24).toFixed(1)}일`
              : `${nuclide.halfLifeHours}h`})
            동안 방사능이 자연 감소하고,
            신장/간을 통한 배설(생물학적 반감기 {adjustedBioHL != null
              ? adjustedBioHL >= 24
                ? `${(adjustedBioHL / 24).toFixed(1)}일`
                : `${adjustedBioHL.toFixed(1)}h`
              : "-"})로 체내 방사성물질이 제거됩니다.
          </p>
        </div>
      </div>

      {/* 일상 방사선 비교 */}
      <div className="rounded-xl bg-white p-4 border border-gray-100 shadow-sm">
        <p className="text-xs text-gray-500 font-medium mb-3">일상 방사선 비교</p>
        <div className="space-y-2">
          {/* 흉부 X-ray 비교 */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">흉부 X-ray 환산</span>
            <span className="font-semibold text-gray-800">
              약 {chestXrayEquiv < 1 ? "1회 미만" : `${Math.round(chestXrayEquiv)}회`}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">자연 배경방사선 환산</span>
            <span className="font-semibold text-gray-800">
              약 {bgDaysEquiv < 1
                ? "1일 미만"
                : bgDaysEquiv < 365
                ? `${Math.round(bgDaysEquiv)}일분`
                : `${(bgDaysEquiv / 365).toFixed(1)}년분`}
            </span>
          </div>
          {/* 막대 비교 차트 */}
          <div className="mt-3 space-y-1.5">
            {DOSE_COMPARISONS.map((comp) => {
              const maxDose = Math.max(effectiveDose, 10);
              const compWidth = (comp.doseMSv / maxDose) * 100;
              const myWidth = (effectiveDose / maxDose) * 100;

              return (
                <div key={comp.label} className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-500 w-20 sm:w-28 text-right shrink-0">{comp.label}</span>
                  <div className="flex-1 h-2 rounded-full bg-gray-50 overflow-hidden relative">
                    <div
                      className="h-full rounded-full bg-gray-300 transition-all duration-300"
                      style={{ width: `${Math.min(compWidth, 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-gray-400 w-14 shrink-0">{comp.doseMSv} mSv</span>
                </div>
              );
            })}
            {/* 본인 선량 표시 */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold text-purple-600 w-20 sm:w-28 text-right shrink-0">본인 선량</span>
              <div className="flex-1 h-2 rounded-full bg-gray-50 overflow-hidden relative">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${style.barColor} transition-all duration-300`}
                  style={{ width: `${Math.min((effectiveDose / Math.max(effectiveDose, 10)) * 100, 100)}%` }}
                />
              </div>
              <span className="text-[10px] font-semibold text-purple-600 w-14 shrink-0">{effectiveDose.toFixed(2)} mSv</span>
            </div>
          </div>
        </div>
      </div>

      {/* 출처 */}
      <p className="text-[10px] text-gray-400 text-right">
        Ref: ICRP Pub.128 (2015), ICRP Pub.103 (2007), UNSCEAR 2008
      </p>
    </div>
  );
}
