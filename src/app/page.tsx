"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/contexts/SessionContext";

export default function Home() {
  const router = useRouter();
  const { session, loading, hasCompletedOnboarding } = useSession();

  useEffect(() => {
    if (loading) return;

    if (!hasCompletedOnboarding) {
      router.replace("/onboarding");
      return;
    }

    // 온보딩 완료 → 대시보드로
    router.replace("/dashboard");
  }, [loading, hasCompletedOnboarding, router]);

  // 로딩 중 스피너 표시
  return (
    <div className="min-h-screen bg-[var(--background)] flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <circle cx="12" cy="12" r="5" />
            <circle cx="12" cy="12" r="9" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
        </div>
        <div className="w-6 h-6 mx-auto rounded-full border-2 border-[var(--primary)] border-t-transparent animate-spin" />
      </div>
    </div>
  );
}
