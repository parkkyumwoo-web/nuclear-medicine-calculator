import { prisma } from "./prisma";

interface SafetyScheduleInput {
  calculationId: string;
  familyMemberNickname: string;
  familyMemberType: string;
  safeAt: Date;
}

/**
 * 계산 결과 기반 알림 스케줄 생성
 * - 각 가족 구성원 안전 시점에 FAMILY_SAFE 알림
 * - 모든 가족 안전 시점에 ALL_SAFE 알림
 */
export async function createNotificationSchedule(
  calculationId: string,
  safetyInputs: SafetyScheduleInput[],
  examinationName: string,
) {
  const notifications = [];
  const now = new Date();

  // 각 가족 구성원 안전 시점 알림
  for (const input of safetyInputs) {
    // 이미 안전한 경우 스킵
    if (input.safeAt <= now) continue;

    notifications.push({
      calculationId,
      type: "FAMILY_SAFE",
      scheduledAt: input.safeAt,
      status: "PENDING",
      title: `${input.familyMemberNickname}와(과) 안전 접촉 가능`,
      body: `${examinationName} 검사 후, 이제 ${input.familyMemberNickname}와(과) 안전하게 접촉할 수 있습니다.`,
      familyMemberNickname: input.familyMemberNickname,
    });
  }

  // 모든 가족 안전 시점 (가장 늦은 시점)
  const futureSafeTimes = safetyInputs
    .map((s) => s.safeAt)
    .filter((t) => t > now);

  if (futureSafeTimes.length > 0) {
    const allSafeAt = new Date(Math.max(...futureSafeTimes.map((t) => t.getTime())));
    notifications.push({
      calculationId,
      type: "ALL_SAFE",
      scheduledAt: allSafeAt,
      status: "PENDING",
      title: "모든 가족과 안전 접촉 가능",
      body: `${examinationName} 검사 후 방사선이 충분히 감쇠되어 모든 가족과 안전하게 접촉할 수 있습니다.`,
      familyMemberNickname: null,
    });
  }

  if (notifications.length > 0) {
    await prisma.notification.createMany({ data: notifications });
  }

  return notifications.length;
}
