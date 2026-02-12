import { prisma } from "./prisma";

/**
 * deviceId로 세션 조회 또는 생성 (upsert)
 */
export async function getOrCreateSession(deviceId: string) {
  return prisma.session.upsert({
    where: { deviceId },
    update: { updatedAt: new Date() },
    create: { deviceId },
    include: {
      familyMembers: true,
    },
  });
}

/**
 * sessionId로 세션 조회 (가족 구성원 포함)
 */
export async function getSessionById(sessionId: string) {
  return prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      familyMembers: true,
    },
  });
}
