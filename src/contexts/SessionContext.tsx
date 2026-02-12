"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { SessionData, FamilyMemberData } from "@/types/session";

interface SessionContextValue {
  session: SessionData | null;
  loading: boolean;
  deviceId: string | null;
  /** 세션 초기화/조회 */
  initSession: () => Promise<void>;
  /** 가족 구성원 목록 갱신 */
  refreshFamilyMembers: () => Promise<void>;
  /** 가족 구성원 직접 설정 (낙관적 업데이트용) */
  setFamilyMembers: (members: FamilyMemberData[]) => void;
  /** 온보딩 완료 여부 */
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (v: boolean) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

function getOrCreateDeviceId(): string {
  const KEY = "cleartime-device-id";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  const initSession = useCallback(async () => {
    try {
      const id = getOrCreateDeviceId();
      setDeviceId(id);

      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId: id }),
      });

      if (!res.ok) throw new Error("Session init failed");
      const { data } = await res.json();
      setSession(data);

      // 온보딩 상태 확인
      const onboarded = localStorage.getItem("cleartime-onboarded");
      if (onboarded === "true") {
        setHasCompletedOnboarding(true);
      }
    } catch (err) {
      console.error("Failed to init session:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshFamilyMembers = useCallback(async () => {
    if (!session) return;
    try {
      const res = await fetch(`/api/family-members?sessionId=${session.id}`);
      if (!res.ok) return;
      const { data } = await res.json();
      setSession((prev) => (prev ? { ...prev, familyMembers: data } : null));
    } catch {
      // 조용히 실패
    }
  }, [session]);

  const setFamilyMembers = useCallback((members: FamilyMemberData[]) => {
    setSession((prev) => (prev ? { ...prev, familyMembers: members } : null));
  }, []);

  const handleSetOnboarding = useCallback((v: boolean) => {
    setHasCompletedOnboarding(v);
    if (v) {
      localStorage.setItem("cleartime-onboarded", "true");
    } else {
      localStorage.removeItem("cleartime-onboarded");
    }
  }, []);

  useEffect(() => {
    initSession();
  }, [initSession]);

  return (
    <SessionContext.Provider
      value={{
        session,
        loading,
        deviceId,
        initSession,
        refreshFamilyMembers,
        setFamilyMembers,
        hasCompletedOnboarding,
        setHasCompletedOnboarding: handleSetOnboarding,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}
