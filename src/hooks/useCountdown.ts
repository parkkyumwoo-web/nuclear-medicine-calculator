"use client";

import { useState, useEffect, useCallback } from "react";

/**
 * 실시간 대시보드 갱신 훅 (30초 주기)
 */
export function useRealtimeUpdate(intervalMs = 30000) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => t + 1);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  const forceUpdate = useCallback(() => setTick((t) => t + 1), []);

  return { tick, forceUpdate };
}
