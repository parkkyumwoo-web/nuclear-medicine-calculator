export type FamilyMemberType = "INFANT" | "CHILD" | "PREGNANT" | "ADULT" | "ELDERLY";

export interface FamilyMemberTypeInfo {
  type: FamilyMemberType;
  label: string;
  icon: string;
  description: string;
  doseRateLimit: number; // uSv/h
}

export const FAMILY_MEMBER_TYPES: FamilyMemberTypeInfo[] = [
  {
    type: "INFANT",
    label: "영아 (0-2세)",
    icon: "\uD83D\uDC76",
    description: "면역 체계가 미성숙한 영아",
    doseRateLimit: 0.5,
  },
  {
    type: "CHILD",
    label: "어린이 (3-17세)",
    icon: "\uD83E\uDDD2",
    description: "성장기 어린이 및 청소년",
    doseRateLimit: 0.5,
  },
  {
    type: "PREGNANT",
    label: "임산부",
    icon: "\uD83E\uDD30",
    description: "임신 중인 가족",
    doseRateLimit: 0.5,
  },
  {
    type: "ADULT",
    label: "성인 가족",
    icon: "\uD83D\uDC64",
    description: "건강한 성인 가족 구성원",
    doseRateLimit: 2.5,
  },
  {
    type: "ELDERLY",
    label: "고령 부모님",
    icon: "\uD83D\uDC74",
    description: "어르신 가족 구성원",
    doseRateLimit: 2.5,
  },
];

export function getFamilyMemberTypeInfo(type: FamilyMemberType): FamilyMemberTypeInfo {
  return FAMILY_MEMBER_TYPES.find((t) => t.type === type)!;
}
