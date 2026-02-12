import type { FamilyMemberType } from "./family";

// Session API
export interface CreateSessionRequest {
  deviceId: string;
}

// Family Member API
export interface CreateFamilyMemberRequest {
  type: FamilyMemberType;
  nickname: string;
}

export interface UpdateFamilyMemberRequest {
  type?: FamilyMemberType;
  nickname?: string;
}

// Calculation API
export interface CreateCalculationRequest {
  examinationId: string;
  administeredDoseMBq: number;
  administrationTime: string; // ISO string
  distanceM: number;
  patientSex?: string;
  patientAge?: number;
  patientWeight?: number;
}

// Push API
export interface PushSubscribeRequest {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

// API Response wrapper
export interface ApiResponse<T> {
  data?: T;
  error?: string;
}
