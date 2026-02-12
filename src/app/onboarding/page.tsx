"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/contexts/SessionContext";

export default function OnboardingPage() {
  const router = useRouter();
  const { setHasCompletedOnboarding } = useSession();

  const handleStart = () => {
    setHasCompletedOnboarding(true);
    router.push("/wizard");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-[var(--background)]">
      <div className="max-w-sm w-full text-center space-y-8 animate-[fadeIn_500ms_ease-out]">
        {/* 아이콘 */}
        <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="white">
            <circle cx="20" cy="20" r="8" />
            <circle cx="20" cy="20" r="14" fill="none" stroke="white" strokeWidth="2" strokeDasharray="4 3" />
          </svg>
        </div>

        {/* 타이틀 */}
        <div className="space-y-3">
          <h1 className="text-2xl font-bold">Clear Time</h1>
          <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
            핵의학 검사 후 가족과의 안전한 접촉 시점을<br />
            정확하게 알려드립니다.
          </p>
        </div>

        {/* 설명 카드들 */}
        <div className="space-y-3 text-left">
          {[
            {
              icon: "1",
              title: "검사 정보 입력",
              desc: "받으신 검사를 선택하세요",
            },
            {
              icon: "2",
              title: "가족 구성원 등록",
              desc: "함께 사는 가족을 알려주세요",
            },
            {
              icon: "3",
              title: "실시간 안전 타이머",
              desc: "가족별 안전 접촉 시점을 알려드립니다",
            },
          ].map((item) => (
            <div
              key={item.icon}
              className="flex items-center gap-3 p-3 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)]"
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-sm font-bold text-blue-600 dark:text-blue-400 shrink-0">
                {item.icon}
              </div>
              <div>
                <div className="text-sm font-semibold">{item.title}</div>
                <div className="text-xs text-[var(--text-secondary)]">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* 시작 버튼 */}
        <button
          onClick={handleStart}
          className="w-full py-3.5 rounded-2xl bg-[var(--primary)] text-white font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-blue-500/25"
        >
          시작하기
        </button>

        <p className="text-[10px] text-[var(--text-secondary)]">
          ICRP, UNSCEAR 기반의 과학적 계산을 사용합니다
        </p>
      </div>
    </div>
  );
}
