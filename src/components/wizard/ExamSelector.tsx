"use client";

import { DEFAULT_EXAMINATIONS } from "@/data/nuclides";
import ExamCard from "./ExamCard";

interface ExamSelectorProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function ExamSelector({ selectedId, onSelect }: ExamSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">어떤 검사를 받으셨나요?</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          검사 종류를 선택하면 방사선 정보가 자동으로 설정됩니다.
        </p>
      </div>

      <div className="grid gap-3">
        {DEFAULT_EXAMINATIONS.map((exam) => (
          <ExamCard
            key={exam.id}
            exam={exam}
            selected={selectedId === exam.id}
            onSelect={() => onSelect(exam.id)}
          />
        ))}
      </div>
    </div>
  );
}
