"use client";

import { useState } from "react";
import type { CalculationInput, PatientInfo } from "@/types/nuclide";
import type { TabId } from "@/types/tabs";
import { useExaminations } from "@/hooks/useExaminations";
import InputForm from "@/components/InputForm";
import ResultDashboard from "@/components/ResultDashboard";
import DecayChart from "@/components/DecayChart";
import PatientDoseCard from "@/components/PatientDoseCard";
import Disclaimer from "@/components/Disclaimer";
import ExaminationManager from "@/components/ExaminationManager";
import MobileHeader from "@/components/MobileHeader";
import BottomTabBar from "@/components/BottomTabBar";

function getDefaultInput(): CalculationInput {
  const now = new Date();
  return {
    examinationId: "pet-fdg",
    administeredDoseMBq: 370,
    administrationTime: now,
    distanceM: 1,
  };
}

const DEFAULT_PATIENT: PatientInfo = {
  sex: "unspecified",
  age: null,
  weight: null,
};

export default function Home() {
  const [input, setInput] = useState<CalculationInput>(getDefaultInput);
  const [patient, setPatient] = useState<PatientInfo>(DEFAULT_PATIENT);
  const [showExamManager, setShowExamManager] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("input");

  const { examinations, addExamination, removeExamination, availableNuclides } =
    useExaminations();

  // Shared card style
  const card = "rounded-2xl bg-[var(--card-bg)] p-5 shadow-sm border border-[var(--card-border)]";

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* ===== Mobile Header (lg:hidden) ===== */}
      <MobileHeader />

      {/* ===== Desktop Header (hidden lg:block) ===== */}
      <header className="hidden lg:block border-b border-[var(--card-border)] bg-[var(--card-bg)] shadow-sm">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-md">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-2.25-1.313M21 7.5v2.25m0-2.25l-2.25 1.313M3 7.5l2.25-1.313M3 7.5l2.25 1.313M3 7.5v2.25m9 3l2.25-1.313M12 12.75l-2.25-1.313M12 12.75V15m0 6.75l2.25-1.313M12 21.75V19.5m0 2.25l-2.25-1.313m0-16.875L12 2.25l2.25 1.313M21 14.25v2.25l-2.25 1.313m-13.5 0L3 16.5v-2.25" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--foreground)]">
                Clear Time
              </h1>
              <p className="text-sm text-[var(--muted)]">
                핵의학 검사 후 안전 복귀 시점 안내
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ===== Desktop Layout (hidden lg:block) ===== */}
      <main className="hidden lg:block mx-auto max-w-6xl px-4 py-6 space-y-6">
        <Disclaimer />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left: Input Form */}
          <div className="lg:col-span-1">
            <div className={`${card} card-hover`}>
              <InputForm
                value={input}
                onChange={setInput}
                examinations={examinations}
                patient={patient}
                onPatientChange={setPatient}
                onOpenExamManager={() => setShowExamManager(true)}
              />
            </div>
          </div>

          {/* Right: Results */}
          <div className="lg:col-span-2 space-y-6">
            <div className={`${card} animate-fade-in`}>
              <ResultDashboard
                input={input}
                examinations={examinations}
                patient={patient}
              />
            </div>
            <div className={`${card} animate-fade-in`}>
              <PatientDoseCard
                input={input}
                examinations={examinations}
                patient={patient}
              />
            </div>
            <div className={`${card} animate-fade-in`}>
              <DecayChart
                input={input}
                examinations={examinations}
                patient={patient}
              />
            </div>
          </div>
        </div>
      </main>

      {/* ===== Mobile Tab Content (lg:hidden) ===== */}
      <main className="lg:hidden px-4 pt-4 pb-20">
        {/* Tab: Input */}
        <div className={activeTab === "input" ? "block animate-tab-in" : "hidden"}>
          <div className={card}>
            <InputForm
              value={input}
              onChange={setInput}
              examinations={examinations}
              patient={patient}
              onPatientChange={setPatient}
              onOpenExamManager={() => setShowExamManager(true)}
            />
          </div>
          <div className="mt-4">
            <Disclaimer />
          </div>
        </div>

        {/* Tab: Result */}
        <div className={activeTab === "result" ? "block animate-tab-in" : "hidden"}>
          <div className={card}>
            <ResultDashboard
              input={input}
              examinations={examinations}
              patient={patient}
            />
          </div>
        </div>

        {/* Tab: Dose */}
        <div className={activeTab === "dose" ? "block animate-tab-in" : "hidden"}>
          <div className={card}>
            <PatientDoseCard
              input={input}
              examinations={examinations}
              patient={patient}
            />
          </div>
        </div>

        {/* Tab: Chart */}
        <div className={activeTab === "chart" ? "block animate-tab-in" : "hidden"}>
          <div className={card}>
            <DecayChart
              input={input}
              examinations={examinations}
              patient={patient}
            />
          </div>
        </div>
      </main>

      {/* ===== Desktop Footer (hidden lg:block) ===== */}
      <footer className="hidden lg:block border-t border-[var(--card-border)] bg-[var(--card-bg)] mt-8">
        <div className="mx-auto max-w-6xl px-4 py-4 text-center text-xs text-[var(--muted)]">
          본 도구는 참고용이며 의료적 판단을 대체하지 않습니다.
        </div>
      </footer>

      {/* ===== Bottom Tab Bar (lg:hidden) ===== */}
      <BottomTabBar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* ===== ExaminationManager modal ===== */}
      {showExamManager && (
        <ExaminationManager
          examinations={examinations}
          availableNuclides={availableNuclides}
          onAdd={addExamination}
          onRemove={removeExamination}
          onClose={() => setShowExamManager(false)}
        />
      )}
    </div>
  );
}
