import type { CreateCalculationRequest, CreateFamilyMemberRequest } from "@/types/api";
import type { CalculationData, FamilyMemberData, SessionData } from "@/types/session";
import type { FamilyMemberType } from "@/types/family";

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "API error");
  return json.data;
}

// Session
export function createSession(deviceId: string) {
  return fetchApi<SessionData>("/api/session", {
    method: "POST",
    body: JSON.stringify({ deviceId }),
  });
}

// Family Members
export function getFamilyMembers(sessionId: string) {
  return fetchApi<FamilyMemberData[]>(`/api/family-members?sessionId=${sessionId}`);
}

export function addFamilyMember(sessionId: string, type: FamilyMemberType, nickname: string) {
  return fetchApi<FamilyMemberData>(`/api/family-members?sessionId=${sessionId}`, {
    method: "POST",
    body: JSON.stringify({ type, nickname } satisfies CreateFamilyMemberRequest),
  });
}

export function updateFamilyMember(id: string, updates: { type?: FamilyMemberType; nickname?: string }) {
  return fetchApi<FamilyMemberData>(`/api/family-members/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export function deleteFamilyMember(id: string) {
  return fetchApi<{ success: boolean }>(`/api/family-members/${id}`, {
    method: "DELETE",
  });
}

// Calculations
export function getCalculations(sessionId: string) {
  return fetchApi<CalculationData[]>(`/api/calculations?sessionId=${sessionId}`);
}

export function createCalculation(sessionId: string, data: CreateCalculationRequest) {
  return fetchApi<CalculationData>(`/api/calculations?sessionId=${sessionId}`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getCalculation(id: string) {
  return fetchApi<CalculationData>(`/api/calculations/${id}`);
}

export function deleteCalculation(id: string) {
  return fetchApi<{ success: boolean }>(`/api/calculations/${id}`, {
    method: "DELETE",
  });
}
