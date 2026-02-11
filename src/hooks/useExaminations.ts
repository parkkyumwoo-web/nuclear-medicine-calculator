"use client";

import { useState, useCallback, useEffect } from "react";
import type { Examination, ExaminationWithMeta } from "@/types/nuclide";
import { DEFAULT_EXAMINATIONS, NUCLIDES } from "@/data/nuclides";

const STORAGE_KEY = "nuc-med-custom-examinations";

function loadCustomExaminations(): Examination[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Examination[];
  } catch {
    return [];
  }
}

function saveCustomExaminations(exams: Examination[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
}

export function useExaminations() {
  const [customExams, setCustomExams] = useState<Examination[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    setCustomExams(loadCustomExaminations());
  }, []);

  const allExaminations: ExaminationWithMeta[] = [
    ...DEFAULT_EXAMINATIONS.map((e) => ({ ...e, builtIn: true })),
    ...customExams.map((e) => ({ ...e, builtIn: false })),
  ];

  const addExamination = useCallback((exam: Examination) => {
    setCustomExams((prev) => {
      const next = [...prev, exam];
      saveCustomExaminations(next);
      return next;
    });
  }, []);

  const removeExamination = useCallback((id: string) => {
    setCustomExams((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveCustomExaminations(next);
      return next;
    });
  }, []);

  const availableNuclides = Object.values(NUCLIDES);

  return {
    examinations: allExaminations,
    addExamination,
    removeExamination,
    availableNuclides,
  };
}
