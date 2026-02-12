"use client";

import { useCallback } from "react";
import { useSession } from "@/contexts/SessionContext";
import type { FamilyMemberType } from "@/types/family";
import type { FamilyMemberData } from "@/types/session";

export function useFamilyMembers() {
  const { session, refreshFamilyMembers, setFamilyMembers } = useSession();

  const members = session?.familyMembers ?? [];

  const addMember = useCallback(
    async (type: FamilyMemberType, nickname: string): Promise<FamilyMemberData | null> => {
      if (!session) return null;
      try {
        const res = await fetch(`/api/family-members?sessionId=${session.id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, nickname }),
        });
        if (!res.ok) return null;
        const { data } = await res.json();
        // 낙관적 업데이트
        setFamilyMembers([...members, data]);
        return data;
      } catch {
        return null;
      }
    },
    [session, members, setFamilyMembers],
  );

  const updateMember = useCallback(
    async (id: string, updates: { type?: FamilyMemberType; nickname?: string }) => {
      try {
        const res = await fetch(`/api/family-members/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        if (!res.ok) return;
        const { data } = await res.json();
        setFamilyMembers(members.map((m) => (m.id === id ? data : m)));
      } catch {
        // 조용히 실패
      }
    },
    [members, setFamilyMembers],
  );

  const removeMember = useCallback(
    async (id: string) => {
      try {
        await fetch(`/api/family-members/${id}`, { method: "DELETE" });
        setFamilyMembers(members.filter((m) => m.id !== id));
      } catch {
        // 조용히 실패
      }
    },
    [members, setFamilyMembers],
  );

  return {
    members,
    addMember,
    updateMember,
    removeMember,
    refreshFamilyMembers,
  };
}
