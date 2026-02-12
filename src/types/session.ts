import type { FamilyMemberType } from "./family";

export interface SessionData {
  id: string;
  deviceId: string;
  familyMembers: FamilyMemberData[];
}

export interface FamilyMemberData {
  id: string;
  type: FamilyMemberType;
  nickname: string;
  doseRateLimit: number;
}

export interface CalculationData {
  id: string;
  examinationId: string;
  examinationName: string;
  nuclideId: string;
  nuclideSymbol: string;
  administeredDoseMBq: number;
  administrationTime: string; // ISO string
  distanceM: number;
  patientSex?: string;
  patientAge?: number;
  patientWeight?: number;
  effectiveHalfLifeH: number;
  effectiveDoseMSv?: number;
  createdAt: string;
  safetyResults: SafetyResultData[];
}

export interface SafetyResultData {
  id: string;
  familyMemberId: string;
  familyMemberNickname?: string;
  familyMemberType?: FamilyMemberType;
  safeTimeHours: number;
  safeAt: string; // ISO string
}
