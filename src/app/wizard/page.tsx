"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/contexts/SessionContext";
import { useFamilyMembers } from "@/hooks/useFamilyMembers";
import { DEFAULT_EXAMINATIONS } from "@/data/nuclides";
import Header from "@/components/shared/Header";
import WizardProgress from "@/components/wizard/WizardProgress";
import ExamSelector from "@/components/wizard/ExamSelector";
import DoseInput from "@/components/wizard/DoseInput";
import FamilySelector, { type FamilySelection } from "@/components/wizard/FamilySelector";
import { createCalculation } from "@/lib/api-client";

function toLocalDateTimeString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function WizardPage() {
  const router = useRouter();
  const { session } = useSession();
  const { addMember } = useFamilyMembers();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: 검사 선택 + 투여 정보
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [doseMBq, setDoseMBq] = useState(370);
  const [adminTime, setAdminTime] = useState(toLocalDateTimeString(new Date()));
  const [distanceM, setDistanceM] = useState(1);
  const [patientSex, setPatientSex] = useState("unspecified");
  const [patientAge, setPatientAge] = useState("");
  const [patientWeight, setPatientWeight] = useState("");
  const [showPatientDetails, setShowPatientDetails] = useState(false);

  // Step 2: 가족 추가
  const [familySelections, setFamilySelections] = useState<FamilySelection[]>([]);

  // 검사 선택 시 기본값 설정
  const handleExamSelect = useCallback((id: string) => {
    setSelectedExamId(id);
    const exam = DEFAULT_EXAMINATIONS.find((e) => e.id === id);
    if (exam) {
      setDoseMBq(exam.defaultDoseMBq);
    }
  }, []);

  const handleNext = () => {
    if (step === 1 && selectedExamId) {
      setStep(2);
    }
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
  };

  const handleSubmit = async () => {
    if (!session || !selectedExamId || familySelections.length === 0) return;
    setSubmitting(true);

    try {
      // 1. 가족 구성원 생성
      for (const sel of familySelections) {
        await addMember(sel.type, sel.nickname);
      }

      // 2. 계산 생성
      const calc = await createCalculation(session.id, {
        examinationId: selectedExamId,
        administeredDoseMBq: doseMBq,
        administrationTime: new Date(adminTime).toISOString(),
        distanceM,
        patientSex: patientSex !== "unspecified" ? patientSex : undefined,
        patientAge: patientAge ? Number(patientAge) : undefined,
        patientWeight: patientWeight ? Number(patientWeight) : undefined,
      });

      // 3. 대시보드로 이동
      router.push(`/dashboard?calcId=${calc.id}`);
    } catch (err) {
      console.error("Wizard submit error:", err);
      alert("계산 생성에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header title="새 계산" showBack />

      <WizardProgress
        currentStep={step}
        totalSteps={2}
        labels={["검사 선택", "가족 추가"]}
      />

      <div className="max-w-lg mx-auto px-4 pb-32">
        {step === 1 && (
          <div className="space-y-6 animate-[fadeIn_300ms_ease-out]">
            <ExamSelector
              selectedId={selectedExamId}
              onSelect={handleExamSelect}
            />

            {selectedExamId && (
              <div className="animate-[fadeIn_300ms_ease-out]">
                <DoseInput
                  examinationId={selectedExamId}
                  doseMBq={doseMBq}
                  administrationTime={adminTime}
                  distanceM={distanceM}
                  patientSex={patientSex}
                  patientAge={patientAge}
                  patientWeight={patientWeight}
                  showPatientDetails={showPatientDetails}
                  onDoseChange={setDoseMBq}
                  onTimeChange={setAdminTime}
                  onDistanceChange={setDistanceM}
                  onPatientSexChange={setPatientSex}
                  onPatientAgeChange={setPatientAge}
                  onPatientWeightChange={setPatientWeight}
                  onTogglePatientDetails={() => setShowPatientDetails((v) => !v)}
                />
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="animate-[fadeIn_300ms_ease-out]">
            <FamilySelector
              selections={familySelections}
              onChange={setFamilySelections}
            />
          </div>
        )}
      </div>

      {/* 하단 고정 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-[var(--background)] border-t border-[var(--card-border)] safe-area-bottom">
        <div className="max-w-lg mx-auto flex gap-3">
          {step === 2 && (
            <button
              onClick={handleBack}
              className="flex-1 py-3 rounded-2xl border border-[var(--card-border)] text-sm font-medium hover:bg-[var(--card-bg)] transition-colors"
            >
              이전
            </button>
          )}

          {step === 1 ? (
            <button
              onClick={handleNext}
              disabled={!selectedExamId}
              className="flex-1 py-3 rounded-2xl bg-[var(--primary)] text-white text-sm font-semibold disabled:opacity-40 hover:opacity-90 active:scale-[0.98] transition-all"
            >
              다음
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={familySelections.length === 0 || submitting}
              className="flex-1 py-3 rounded-2xl bg-[var(--primary)] text-white text-sm font-semibold disabled:opacity-40 hover:opacity-90 active:scale-[0.98] transition-all"
            >
              {submitting ? "계산 중..." : "결과 보기"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
