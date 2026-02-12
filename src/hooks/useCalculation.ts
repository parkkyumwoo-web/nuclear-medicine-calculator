"use client";

import { useState, useEffect, useCallback } from "react";
import type { CalculationData } from "@/types/session";
import { getCalculation } from "@/lib/api-client";

export function useCalculation(calculationId: string | null) {
  const [calculation, setCalculation] = useState<CalculationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCalculation = useCallback(async () => {
    if (!calculationId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getCalculation(calculationId);
      setCalculation(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }, [calculationId]);

  useEffect(() => {
    fetchCalculation();
  }, [fetchCalculation]);

  return { calculation, loading, error, refetch: fetchCalculation };
}
