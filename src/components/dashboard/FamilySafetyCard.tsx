"use client";

import FamilySafetyTimer from "./FamilySafetyTimer";
import type { SafetyResultData } from "@/types/session";

interface FamilySafetyCardProps {
  safetyResults: SafetyResultData[];
  now: Date;
}

export default function FamilySafetyCard({ safetyResults, now }: FamilySafetyCardProps) {
  if (safetyResults.length === 0) return null;

  const allSafe = safetyResults.every((sr) => now >= new Date(sr.safeAt));

  return (
    <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)]">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold flex items-center gap-2">
          {allSafe ? (
            <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-glow" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          )}
          가족 안전 시간
        </h3>
        {allSafe && (
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            모두 안전
          </span>
        )}
      </div>

      <div className="space-y-2">
        {safetyResults.map((sr) => (
          <FamilySafetyTimer
            key={sr.id}
            nickname={sr.familyMemberNickname ?? "가족"}
            type={sr.familyMemberType ?? "ADULT"}
            safeAt={new Date(sr.safeAt)}
            now={now}
          />
        ))}
      </div>
    </div>
  );
}
