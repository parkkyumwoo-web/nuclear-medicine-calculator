"use client";

import { useRouter } from "next/navigation";

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export default function Header({ title = "Clear Time", showBack = false, rightAction }: HeaderProps) {
  const router = useRouter();

  return (
    <header className="header-glass sticky top-0 z-50 safe-area-top">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => router.back()}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
              aria-label="뒤로 가기"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 4l-6 6 6 6" />
              </svg>
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
                <circle cx="8" cy="8" r="3" />
                <circle cx="8" cy="8" r="6" fill="none" stroke="white" strokeWidth="1" strokeDasharray="2 2" />
              </svg>
            </div>
            <h1 className="text-base font-semibold">{title}</h1>
          </div>
        </div>
        {rightAction && <div>{rightAction}</div>}
      </div>
    </header>
  );
}
