"use client";

import { NUCLIDES, DEFAULT_EXAMINATIONS } from "@/data/nuclides";

interface DoseInputProps {
  examinationId: string;
  doseMBq: number;
  administrationTime: string; // datetime-local format
  distanceM: number;
  patientSex: string;
  patientAge: string;
  patientWeight: string;
  showPatientDetails: boolean;
  onDoseChange: (v: number) => void;
  onTimeChange: (v: string) => void;
  onDistanceChange: (v: number) => void;
  onPatientSexChange: (v: string) => void;
  onPatientAgeChange: (v: string) => void;
  onPatientWeightChange: (v: string) => void;
  onTogglePatientDetails: () => void;
}

export default function DoseInput({
  examinationId,
  doseMBq,
  administrationTime,
  distanceM,
  patientSex,
  patientAge,
  patientWeight,
  showPatientDetails,
  onDoseChange,
  onTimeChange,
  onDistanceChange,
  onPatientSexChange,
  onPatientAgeChange,
  onPatientWeightChange,
  onTogglePatientDetails,
}: DoseInputProps) {
  const exam = DEFAULT_EXAMINATIONS.find((e) => e.id === examinationId);
  const nuclide = exam ? NUCLIDES[exam.nuclideId] : null;

  return (
    <div className="space-y-4">
      {/* 핵종 정보 배지 */}
      {nuclide && exam && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
            {nuclide.symbol}
          </span>
          <span className="text-xs text-[var(--text-secondary)]">
            {nuclide.name} | 반감기 {nuclide.halfLifeHours}h
            {exam.biologicalHalfLifeHours && ` | 생물학적 ${exam.biologicalHalfLifeHours}h`}
          </span>
        </div>
      )}

      {/* 투여량 */}
      <div>
        <label className="block text-sm font-medium mb-1.5">투여량 (MBq)</label>
        <input
          type="number"
          value={doseMBq}
          onChange={(e) => onDoseChange(Number(e.target.value))}
          min={1}
          step={10}
          className="w-full px-3 py-2.5 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
        />
      </div>

      {/* 투여 시각 */}
      <div>
        <label className="block text-sm font-medium mb-1.5">투여 시각</label>
        <input
          type="datetime-local"
          value={administrationTime}
          onChange={(e) => onTimeChange(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
        />
      </div>

      {/* 거리 */}
      <div>
        <label className="block text-sm font-medium mb-1.5">거리 (m)</label>
        <input
          type="number"
          value={distanceM}
          onChange={(e) => onDistanceChange(Number(e.target.value))}
          min={0.1}
          step={0.1}
          className="w-full px-3 py-2.5 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
        />
      </div>

      {/* 환자 정보 토글 */}
      <button
        onClick={onTogglePatientDetails}
        className="flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--foreground)] transition-colors"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className={`transition-transform ${showPatientDetails ? "rotate-90" : ""}`}
        >
          <path d="M6 4l4 4-4 4" />
        </svg>
        환자 정보 (선택 사항)
      </button>

      {showPatientDetails && (
        <div className="space-y-3 pl-4 border-l-2 border-[var(--card-border)] animate-[fadeIn_200ms_ease-out]">
          <div>
            <label className="block text-xs font-medium mb-1">성별</label>
            <select
              value={patientSex}
              onChange={(e) => onPatientSexChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-sm"
            >
              <option value="unspecified">미지정</option>
              <option value="male">남성</option>
              <option value="female">여성</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">나이</label>
              <input
                type="number"
                value={patientAge}
                onChange={(e) => onPatientAgeChange(e.target.value)}
                placeholder="선택"
                min={1}
                max={120}
                className="w-full px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">체중 (kg)</label>
              <input
                type="number"
                value={patientWeight}
                onChange={(e) => onPatientWeightChange(e.target.value)}
                placeholder="선택"
                min={10}
                max={250}
                className="w-full px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
