"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "@/contexts/SessionContext";
import type { CalculationData } from "@/types/session";
import { getCalculations, deleteCalculation as apiDeleteCalc } from "@/lib/api-client";

export function useCalculationHistory() {
  const { session } = useSession();
  const [calculations, setCalculations] = useState<CalculationData[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    try {
      const data = await getCalculations(session.id);
      setCalculations(data);
    } catch {
      // 조용히 실패
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const deleteCalculation = useCallback(
    async (id: string) => {
      try {
        await apiDeleteCalc(id);
        setCalculations((prev) => prev.filter((c) => c.id !== id));
      } catch {
        // 조용히 실패
      }
    },
    [],
  );

  return { calculations, loading, fetchHistory, deleteCalculation };
}
