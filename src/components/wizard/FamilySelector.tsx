"use client";

import { FAMILY_MEMBER_TYPES, type FamilyMemberType } from "@/types/family";
import FamilyMemberCard from "./FamilyMemberCard";

export interface FamilySelection {
  type: FamilyMemberType;
  nickname: string;
}

interface FamilySelectorProps {
  selections: FamilySelection[];
  onChange: (selections: FamilySelection[]) => void;
}

export default function FamilySelector({ selections, onChange }: FamilySelectorProps) {
  const isSelected = (type: FamilyMemberType) =>
    selections.some((s) => s.type === type);

  const getNickname = (type: FamilyMemberType) =>
    selections.find((s) => s.type === type)?.nickname ?? "";

  const toggleType = (type: FamilyMemberType) => {
    if (isSelected(type)) {
      onChange(selections.filter((s) => s.type !== type));
    } else {
      const info = FAMILY_MEMBER_TYPES.find((t) => t.type === type)!;
      onChange([...selections, { type, nickname: info.label }]);
    }
  };

  const updateNickname = (type: FamilyMemberType, nickname: string) => {
    onChange(selections.map((s) => (s.type === type ? { ...s, nickname } : s)));
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold">집에 누가 기다리고 있나요?</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          함께 사는 가족을 선택하세요. 구성원별 안전 시간을 따로 계산합니다.
        </p>
      </div>

      <div className="grid gap-3">
        {FAMILY_MEMBER_TYPES.map((typeInfo) => (
          <FamilyMemberCard
            key={typeInfo.type}
            typeInfo={typeInfo}
            selected={isSelected(typeInfo.type)}
            nickname={getNickname(typeInfo.type)}
            onToggle={() => toggleType(typeInfo.type)}
            onNicknameChange={(v) => updateNickname(typeInfo.type, v)}
          />
        ))}
      </div>

      {selections.length > 0 && (
        <p className="text-xs text-[var(--text-secondary)] text-center">
          {selections.length}명 선택됨
        </p>
      )}
    </div>
  );
}
