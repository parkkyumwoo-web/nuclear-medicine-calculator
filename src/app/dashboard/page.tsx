"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "@/contexts/SessionContext";
import { useCalculation } from "@/hooks/useCalculation";
import { useCalculationHistory } from "@/hooks/useCalculationHistory";
import { useRealtimeUpdate } from "@/hooks/useCountdown";
import Header from "@/components/shared/Header";
import BottomNav from "@/components/shared/BottomNav";
import BodyStatusCard from "@/components/dashboard/BodyStatusCard";
import FamilySafetyCard from "@/components/dashboard/FamilySafetyCard";
import IsotopeClearCard from "@/components/dashboard/IsotopeClearCard";
import DoseComparisonCard from "@/components/dashboard/DoseComparisonCard";
import DecayChartSection from "@/components/dashboard/DecayChartSection";
import NotificationBanner from "@/components/dashboard/NotificationBanner";
import Disclaimer from "@/components/Disclaimer";

function LoadingSpinner() {
  return (
    <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 mx-auto rounded-full border-2 border-[var(--primary)] border-t-transparent animate-spin" />
        <p className="text-sm text-[var(--text-secondary)]">불러오는 중...</p>
      </div>
    </div>
  );
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { loading: sessionLoading } = useSession();
  const calcIdParam = searchParams.get("calcId");

  const { calculations, loading: historyLoading } = useCalculationHistory();
  const activeCalcId = calcIdParam ?? calculations[0]?.id ?? null;
  const { calculation, loading: calcLoading } = useCalculation(activeCalcId);

  const { tick } = useRealtimeUpdate(30000);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    setNow(new Date());
  }, [tick]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isLoading = sessionLoading || historyLoading || calcLoading;

  useEffect(() => {
    if (!sessionLoading && !historyLoading && !calcLoading) {
      if (!calculation && !calcIdParam && calculations.length === 0) {
        router.replace("/wizard");
      }
    }
  }, [sessionLoading, historyLoading, calcLoading, calculation, calcIdParam, calculations.length, router]);

  if (isLoading) return <LoadingSpinner />;
  if (!calculation) return null;

  return (
    <div className="min-h-screen bg-[var(--background)] pb-20 lg:pb-0">
      <div className="lg:hidden">
        <Header title="Clear Time" />
      </div>

      {/* 데스크톱 */}
      <div className="hidden lg:grid lg:grid-cols-[320px_1fr] lg:min-h-screen">
        <aside className="border-r border-[var(--card-border)] p-4 space-y-4 overflow-y-auto">
          <Header title="Clear Time" />
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)]">
              <div className="text-xs text-[var(--text-secondary)]">현재 검사</div>
              <div className="font-semibold text-sm mt-1">{calculation.examinationName}</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">
                {calculation.nuclideSymbol} | {calculation.administeredDoseMBq} MBq
              </div>
            </div>
            {calculations.length > 1 && (
              <div>
                <div className="text-xs text-[var(--text-secondary)] mb-2">이전 계산</div>
                {calculations.slice(1, 4).map((c) => (
                  <button
                    key={c.id}
                    onClick={() => router.push(`/dashboard?calcId=${c.id}`)}
                    className="w-full text-left p-2 rounded-lg hover:bg-[var(--card-bg)] transition-colors text-xs"
                  >
                    <div className="font-medium">{c.examinationName}</div>
                    <div className="text-[var(--text-secondary)]">
                      {new Date(c.createdAt).toLocaleDateString("ko-KR")}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        <main className="p-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto space-y-4">
            <NotificationBanner />
            <BodyStatusCard calculation={calculation} now={now} />
            <FamilySafetyCard safetyResults={calculation.safetyResults} now={now} />
            <IsotopeClearCard calculation={calculation} now={now} />
            {calculation.effectiveDoseMSv != null && (
              <DoseComparisonCard effectiveDoseMSv={calculation.effectiveDoseMSv} />
            )}
            <DecayChartSection calculation={calculation} />
            <Disclaimer />
          </div>
        </main>
      </div>

      {/* 모바일 */}
      <div className="lg:hidden px-4 py-4 space-y-4">
        <NotificationBanner />
        <BodyStatusCard calculation={calculation} now={now} />
        <FamilySafetyCard safetyResults={calculation.safetyResults} now={now} />
        <IsotopeClearCard calculation={calculation} now={now} />
        {calculation.effectiveDoseMSv != null && (
          <DoseComparisonCard effectiveDoseMSv={calculation.effectiveDoseMSv} />
        )}
        <DecayChartSection calculation={calculation} />
        <Disclaimer />
      </div>

      <BottomNav />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <DashboardContent />
    </Suspense>
  );
}
