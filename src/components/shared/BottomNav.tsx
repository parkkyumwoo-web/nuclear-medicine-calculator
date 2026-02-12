"use client";

import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "대시보드",
    path: "/dashboard",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="12" y="3" width="7" height="4" rx="1.5" />
        <rect x="3" y="12" width="7" height="4" rx="1.5" />
        <rect x="12" y="9" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    id: "history",
    label: "이력",
    path: "/history",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="11" cy="11" r="8" />
        <path d="M11 7v4l3 2" />
      </svg>
    ),
  },
  {
    id: "new",
    label: "새 계산",
    path: "/wizard",
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <path d="M11 7v8M7 11h8" />
      </svg>
    ),
  },
] as const;

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="lg:hidden tab-bar-glass fixed bottom-0 left-0 right-0 z-50 safe-area-bottom">
      <div className="flex items-center justify-around h-16">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.path || (item.path === "/dashboard" && pathname === "/");
          return (
            <button
              key={item.id}
              onClick={() => router.push(item.path)}
              className={`flex flex-col items-center gap-0.5 px-4 py-1 transition-all ${
                isActive
                  ? "text-[var(--primary)] scale-105"
                  : "text-[var(--text-secondary)] opacity-70"
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-medium">{item.label}</span>
              {isActive && (
                <div className="w-4 h-0.5 rounded-full bg-[var(--primary)] mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
