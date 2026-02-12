"use client";

import type { FamilyMemberTypeInfo } from "@/types/family";

interface FamilyMemberCardProps {
  typeInfo: FamilyMemberTypeInfo;
  selected: boolean;
  nickname: string;
  onToggle: () => void;
  onNicknameChange: (v: string) => void;
}

export default function FamilyMemberCard({
  typeInfo,
  selected,
  nickname,
  onToggle,
  onNicknameChange,
}: FamilyMemberCardProps) {
  return (
    <div
      className={`rounded-2xl border-2 transition-all ${
        selected
          ? "border-[var(--primary)] bg-blue-50 dark:bg-blue-900/20 shadow-md"
          : "border-[var(--card-border)] bg-[var(--card-bg)]"
      }`}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4"
      >
        <span className="text-2xl">{typeInfo.icon}</span>
        <div className="flex-1 text-left">
          <div className="font-semibold text-sm">{typeInfo.label}</div>
          <div className="text-[10px] text-[var(--text-secondary)]">
            기준: {typeInfo.doseRateLimit} uSv/h
          </div>
        </div>
        <div
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
            selected
              ? "border-[var(--primary)] bg-[var(--primary)]"
              : "border-[var(--card-border)]"
          }`}
        >
          {selected && (
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 6l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </button>

      {selected && (
        <div className="px-4 pb-4 animate-[fadeIn_200ms_ease-out]">
          <input
            type="text"
            value={nickname}
            onChange={(e) => onNicknameChange(e.target.value)}
            placeholder={`별명 (예: 우리 아기, 엄마)`}
            className="w-full px-3 py-2 rounded-xl border border-[var(--card-border)] bg-white dark:bg-slate-800 text-sm focus:outline-none focus:border-[var(--primary)]"
          />
        </div>
      )}
    </div>
  );
}
