"use client";

import { NUCLIDES } from "@/data/nuclides";
import type { CalculationInput, ExaminationWithMeta, PatientInfo } from "@/types/nuclide";

interface InputFormProps {
  value: CalculationInput;
  onChange: (input: CalculationInput) => void;
  examinations: ExaminationWithMeta[];
  patient: PatientInfo;
  onPatientChange: (p: PatientInfo) => void;
  onOpenExamManager: () => void;
}

export default function InputForm({
  value,
  onChange,
  examinations,
  patient,
  onPatientChange,
  onOpenExamManager,
}: InputFormProps) {
  const selectedExam = examinations.find((e) => e.id === value.examinationId);
  const nuclide = selectedExam ? NUCLIDES[selectedExam.nuclideId] : null;

  function handleExamChange(examId: string) {
    const exam = examinations.find((e) => e.id === examId);
    if (exam) {
      onChange({
        ...value,
        examinationId: examId,
        administeredDoseMBq: exam.defaultDoseMBq,
      });
    }
  }

  function toLocalDatetimeString(date: Date): string {
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60 * 1000);
    return local.toISOString().slice(0, 16);
  }

  return (
    <div className="space-y-5">
      {/* Section: 환자 정보 */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} className="text-blue-600">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
          <h2 className="text-base font-semibold text-gray-800">환자 정보</h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">성별</label>
            <select
              value={patient.sex}
              onChange={(e) =>
                onPatientChange({ ...patient, sex: e.target.value as PatientInfo["sex"] })
              }
              className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="unspecified">미지정</option>
              <option value="male">남성</option>
              <option value="female">여성</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">나이</label>
            <input
              type="number"
              min={0}
              max={120}
              placeholder="세"
              value={patient.age ?? ""}
              onChange={(e) =>
                onPatientChange({
                  ...patient,
                  age: e.target.value === "" ? null : Number(e.target.value),
                })
              }
              className="w-full rounded-lg border border-gray-200 px-2.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">체중</label>
            <input
              type="number"
              min={1}
              max={300}
              placeholder="kg"
              value={patient.weight ?? ""}
              onChange={(e) =>
                onPatientChange({
                  ...patient,
                  weight: e.target.value === "" ? null : Number(e.target.value),
                })
              }
              className="w-full rounded-lg border border-gray-200 px-2.5 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
        <p className="mt-1.5 text-xs text-gray-400">
          입력 시 생물학적 반감기 보정에 반영됩니다 (선택사항)
        </p>
      </div>

      <hr className="border-gray-100" />

      {/* Section: 검사 정보 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} className="text-blue-600">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
            </svg>
            <h2 className="text-base font-semibold text-gray-800">검사 정보</h2>
          </div>
          <button
            onClick={onOpenExamManager}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors"
          >
            검사 관리
          </button>
        </div>

        {/* 검사 종류 */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">검사 종류</label>
          <select
            value={value.examinationId}
            onChange={(e) => handleExamChange(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            {examinations.map((exam) => (
              <option key={exam.id} value={exam.id}>
                {exam.name} {!exam.builtIn ? "(사용자)" : ""}
              </option>
            ))}
          </select>
          {selectedExam && (
            <p className="mt-1 text-xs text-gray-400">{selectedExam.description}</p>
          )}
        </div>
      </div>

      {/* 핵종 정보 뱃지 */}
      {nuclide && (
        <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 px-4 py-3 text-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-xs">
            {nuclide.symbol}
          </div>
          <div>
            <span className="font-medium text-gray-700">{nuclide.name}</span>
            <span className="mx-1.5 text-gray-300">|</span>
            <span className="text-gray-500">
              물리적 T½:{" "}
              {nuclide.halfLifeHours >= 24
                ? `${(nuclide.halfLifeHours / 24).toFixed(1)}일`
                : `${nuclide.halfLifeHours}시간`}
            </span>
            {selectedExam?.biologicalHalfLifeHours && (
              <>
                <span className="mx-1.5 text-gray-300">|</span>
                <span className="text-gray-500">
                  생물학적 T½: {selectedExam.biologicalHalfLifeHours}시간
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* 투여량 */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">투여량 (MBq)</label>
        <input
          type="number"
          min={1}
          step={1}
          value={value.administeredDoseMBq || ""}
          onChange={(e) => {
            const raw = e.target.value;
            onChange({
              ...value,
              administeredDoseMBq: raw === "" ? 0 : Number(raw),
            });
          }}
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
        {selectedExam && (
          <p className="mt-1 text-xs text-gray-400">
            표준 투여량: {selectedExam.defaultDoseMBq} MBq
          </p>
        )}
      </div>

      {/* 투여 시각 */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">투여 시각</label>
        <input
          type="datetime-local"
          value={toLocalDatetimeString(value.administrationTime)}
          onChange={(e) =>
            onChange({
              ...value,
              administrationTime: new Date(e.target.value),
            })
          }
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* 거리 */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">거리 (m)</label>
        <input
          type="number"
          min={0.1}
          step={0.1}
          value={value.distanceM}
          onChange={(e) =>
            onChange({
              ...value,
              distanceM: Math.max(0.1, Number(e.target.value)),
            })
          }
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        />
        <p className="mt-1 text-xs text-gray-400">
          1m = 일반적 대화 거리, 0.3m = 밀접 접촉
        </p>
      </div>
    </div>
  );
}
