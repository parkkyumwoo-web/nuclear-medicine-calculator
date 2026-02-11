"use client";

import { useState } from "react";
import type { Examination, ExaminationWithMeta, Nuclide } from "@/types/nuclide";

interface ExaminationManagerProps {
  examinations: ExaminationWithMeta[];
  availableNuclides: Nuclide[];
  onAdd: (exam: Examination) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}

export default function ExaminationManager({
  examinations,
  availableNuclides,
  onAdd,
  onRemove,
  onClose,
}: ExaminationManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [nuclideId, setNuclideId] = useState(availableNuclides[0]?.id ?? "");
  const [defaultDoseMBq, setDefaultDoseMBq] = useState(370);
  const [description, setDescription] = useState("");
  const [biologicalHalfLifeHours, setBiologicalHalfLifeHours] = useState<number | "">("");

  function handleAdd() {
    if (!name.trim() || !nuclideId) return;

    const id = `custom-${Date.now()}`;
    const exam: Examination = {
      id,
      name: name.trim(),
      nuclideId,
      defaultDoseMBq,
      description: description.trim() || name.trim(),
      biologicalHalfLifeHours:
        biologicalHalfLifeHours !== "" ? Number(biologicalHalfLifeHours) : undefined,
    };

    onAdd(exam);
    setName("");
    setDescription("");
    setDefaultDoseMBq(370);
    setBiologicalHalfLifeHours("");
    setShowAddForm(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative w-full max-h-[90vh] lg:mx-4 lg:max-w-lg overflow-y-auto rounded-t-2xl lg:rounded-2xl bg-white p-6 shadow-2xl animate-slide-up-sheet lg:animate-in safe-area-bottom">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-gray-900">검사 항목 관리</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Examination list */}
        <div className="space-y-2 mb-5">
          {examinations.map((exam) => (
            <div
              key={exam.id}
              className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-800 truncate">{exam.name}</p>
                <p className="text-xs text-gray-500">
                  {exam.nuclideId.toUpperCase()} | {exam.defaultDoseMBq} MBq
                  {exam.biologicalHalfLifeHours
                    ? ` | 생물학적 T½: ${exam.biologicalHalfLifeHours}h`
                    : ""}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-3">
                {exam.builtIn ? (
                  <span className="text-xs text-gray-400 whitespace-nowrap">기본</span>
                ) : (
                  <button
                    onClick={() => onRemove(exam.id)}
                    className="rounded-lg px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    삭제
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add form toggle */}
        {!showAddForm ? (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full rounded-xl border-2 border-dashed border-gray-200 py-3 text-sm font-medium text-gray-500 hover:border-blue-300 hover:text-blue-600 transition-colors"
          >
            + 새 검사 항목 추가
          </button>
        ) : (
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-gray-800">새 검사 항목</h3>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">검사명 *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 뇌관류 스캔"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">핵종 *</label>
                <select
                  value={nuclideId}
                  onChange={(e) => setNuclideId(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                >
                  {availableNuclides.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.symbol} ({n.name})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  기본 투여량 (MBq) *
                </label>
                <input
                  type="number"
                  min={1}
                  value={defaultDoseMBq}
                  onChange={(e) => setDefaultDoseMBq(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                생물학적 반감기 (시간, 선택)
              </label>
              <input
                type="number"
                min={0}
                step={0.1}
                value={biologicalHalfLifeHours}
                onChange={(e) =>
                  setBiologicalHalfLifeHours(e.target.value === "" ? "" : Number(e.target.value))
                }
                placeholder="미입력 시 물리적 반감기만 사용"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">설명 (선택)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="검사 목적 등"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={handleAdd}
                disabled={!name.trim() || !nuclideId}
                className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
              >
                추가
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                취소
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
