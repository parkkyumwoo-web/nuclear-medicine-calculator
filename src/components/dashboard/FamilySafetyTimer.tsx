"use client";

import CountdownTimer from "@/components/shared/CountdownTimer";
import SafetyBadge from "@/components/shared/SafetyBadge";
import { getFamilyMemberTypeInfo, type FamilyMemberType } from "@/types/family";

interface FamilySafetyTimerProps {
  nickname: string;
  type: FamilyMemberType;
  safeAt: Date;
  now: Date;
}

export default function FamilySafetyTimer({ nickname, type, safeAt, now }: FamilySafetyTimerProps) {
  const isSafe = now >= safeAt;
  const typeInfo = getFamilyMemberTypeInfo(type);

  const safeTimeFormatted = safeAt.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  const safeDateFormatted = safeAt.toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
  });

  const isToday = safeAt.toDateString() === now.toDateString();

  return (
    <div
      className={`p-3 rounded-xl border transition-all ${
        isSafe
          ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/20"
          : "border-[var(--card-border)] bg-white dark:bg-slate-800/50"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg">{typeInfo.icon}</span>
          <div>
            <div className="text-sm font-semibold">{nickname}</div>
            <div className="text-[10px] text-[var(--text-secondary)]">
              {typeInfo.label} | {typeInfo.doseRateLimit} uSv/h
            </div>
          </div>
        </div>
        <SafetyBadge isSafe={isSafe} />
      </div>

      <div className="mt-2 flex items-center justify-between">
        {isSafe ? (
          <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
            안전하게 접촉 가능합니다
          </span>
        ) : (
          <>
            <div className="text-xs text-[var(--text-secondary)]">
              {isToday ? "오늘" : safeDateFormatted} {safeTimeFormatted}에 안전
            </div>
            <CountdownTimer targetTime={safeAt} />
          </>
        )}
      </div>
    </div>
  );
}
