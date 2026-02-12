"use client";

import { useState, useCallback } from "react";
import { useSession } from "@/contexts/SessionContext";

export function usePushNotification() {
  const { session } = useSession();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  // 브라우저 지원 여부 확인
  useState(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window) {
      setIsSupported(true);
    }
  });

  const subscribe = useCallback(async () => {
    if (!session || !isSupported) return false;

    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return false;

      // VAPID 공개키 가져오기
      const res = await fetch("/api/push/vapid-key");
      const { data } = await res.json();
      if (!data.publicKey) return false;

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: data.publicKey,
      });

      const subJson = subscription.toJSON();
      if (!subJson.endpoint || !subJson.keys) return false;

      // 서버에 구독 등록
      await fetch(`/api/push/subscribe?sessionId=${session.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: subJson.endpoint,
          keys: {
            p256dh: subJson.keys.p256dh,
            auth: subJson.keys.auth,
          },
        }),
      });

      setIsSubscribed(true);
      return true;
    } catch (err) {
      console.error("Push subscription failed:", err);
      return false;
    }
  }, [session, isSupported]);

  return { isSubscribed, isSupported, subscribe };
}
