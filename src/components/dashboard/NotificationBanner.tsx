"use client";

import { usePushNotification } from "@/hooks/usePushNotification";

export default function NotificationBanner() {
  const { isSubscribed, isSupported, subscribe } = usePushNotification();

  if (!isSupported || isSubscribed) return null;

  return (
    <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center shrink-0 mt-0.5">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#3b82f6" strokeWidth="1.5">
            <path d="M8 2a4 4 0 014 4c0 3 1 4 1 4H3s1-1 1-4a4 4 0 014-4z" />
            <path d="M6.5 12a1.5 1.5 0 003 0" />
          </svg>
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold text-blue-700 dark:text-blue-400">
            안전 시점 알림 받기
          </div>
          <p className="text-xs text-blue-600/70 dark:text-blue-400/70 mt-0.5">
            가족과 안전하게 접촉 가능한 시점에 알림을 보내드립니다.
          </p>
          <button
            onClick={subscribe}
            className="mt-2 px-4 py-1.5 rounded-lg bg-blue-500 text-white text-xs font-medium hover:bg-blue-600 transition-colors"
          >
            알림 허용
          </button>
        </div>
      </div>
    </div>
  );
}
