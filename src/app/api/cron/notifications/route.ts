import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPushNotification } from "@/lib/push";

export async function POST(request: NextRequest) {
  // CRON_SECRET 검증
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 발송할 알림 조회: PENDING이고 scheduledAt이 현재 이전
    const pendingNotifications = await prisma.notification.findMany({
      where: {
        status: "PENDING",
        scheduledAt: { lte: new Date() },
      },
      include: {
        calculation: {
          include: {
            session: {
              include: { pushSubscriptions: true },
            },
          },
        },
      },
      take: 50,
    });

    let sent = 0;
    let failed = 0;

    for (const notification of pendingNotifications) {
      const subscriptions = notification.calculation.session.pushSubscriptions;

      if (subscriptions.length === 0) {
        // 구독이 없으면 스킵 (실패 처리하지 않음)
        await prisma.notification.update({
          where: { id: notification.id },
          data: { status: "SENT", sentAt: new Date() },
        });
        continue;
      }

      let success = false;
      for (const sub of subscriptions) {
        const result = await sendPushNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          {
            title: notification.title,
            body: notification.body,
            url: "/dashboard",
          },
        );
        if (result) success = true;
      }

      await prisma.notification.update({
        where: { id: notification.id },
        data: {
          status: success ? "SENT" : "FAILED",
          sentAt: success ? new Date() : undefined,
        },
      });

      if (success) sent++;
      else failed++;
    }

    return NextResponse.json({
      data: {
        processed: pendingNotifications.length,
        sent,
        failed,
      },
    });
  } catch (err) {
    console.error("Cron notification error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
