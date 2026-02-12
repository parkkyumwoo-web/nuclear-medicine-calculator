"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCalculationHistory } from "@/hooks/useCalculationHistory";
import Header from "@/components/shared/Header";
import BottomNav from "@/components/shared/BottomNav";
import HistoryList from "@/components/history/HistoryList";

export default function HistoryPage() {
  const router = useRouter();
  const { calculations, loading, deleteCalculation } = useCalculationHistory();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--background)] pb-20">
      <Header title="계산 이력" />

      <div className="max-w-lg mx-auto px-4 py-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 mx-auto rounded-full border-2 border-[var(--primary)] border-t-transparent animate-spin" />
          </div>
        ) : (
          <HistoryList
            calculations={calculations}
            now={now}
            onSelect={(id) => router.push(`/dashboard?calcId=${id}`)}
            onDelete={deleteCalculation}
          />
        )}
      </div>

      <BottomNav />
    </div>
  );
}
