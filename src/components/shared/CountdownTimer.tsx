"use client";

import { useState, useEffect } from "react";

interface CountdownTimerProps {
  targetTime: Date;
  onReached?: () => void;
  className?: string;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "안전";

  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}시간 ${String(minutes).padStart(2, "0")}분`;
  }
  if (minutes > 0) {
    return `${minutes}분 ${String(seconds).padStart(2, "0")}초`;
  }
  return `${seconds}초`;
}

export default function CountdownTimer({ targetTime, onReached, className }: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(() => targetTime.getTime() - Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      const diff = targetTime.getTime() - Date.now();
      setRemaining(diff);
      if (diff <= 0) {
        clearInterval(timer);
        onReached?.();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [targetTime, onReached]);

  const isSafe = remaining <= 0;

  return (
    <span className={className ?? (isSafe ? "text-emerald-500 font-semibold" : "font-mono tabular-nums")}>
      {formatCountdown(remaining)}
    </span>
  );
}
