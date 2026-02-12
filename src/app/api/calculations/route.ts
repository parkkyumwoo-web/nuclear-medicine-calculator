import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_EXAMINATIONS } from "@/data/nuclides";
import { NUCLIDES, PATIENT_DOSE_COEFFICIENTS } from "@/data/nuclides";
import {
  calcEffectiveHalfLife,
  adjustBiologicalHalfLife,
  calcSafeTime,
  calcPatientEffectiveDose,
} from "@/lib/calculator";
import { createNotificationSchedule } from "@/lib/notifications";
import type { CreateCalculationRequest } from "@/types/api";
import type { FamilyMemberType } from "@/types/family";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }

    const calculations = await prisma.calculation.findMany({
      where: { sessionId },
      include: {
        safetyResults: {
          include: { familyMember: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      data: calculations.map((c) => ({
        id: c.id,
        examinationId: c.examinationId,
        examinationName: c.examinationName,
        nuclideId: c.nuclideId,
        nuclideSymbol: c.nuclideSymbol,
        administeredDoseMBq: c.administeredDoseMBq,
        administrationTime: c.administrationTime.toISOString(),
        distanceM: c.distanceM,
        patientSex: c.patientSex,
        patientAge: c.patientAge,
        patientWeight: c.patientWeight,
        effectiveHalfLifeH: c.effectiveHalfLifeH,
        effectiveDoseMSv: c.effectiveDoseMSv,
        createdAt: c.createdAt.toISOString(),
        safetyResults: c.safetyResults.map((sr) => ({
          id: sr.id,
          familyMemberId: sr.familyMemberId,
          familyMemberNickname: sr.familyMember.nickname,
          familyMemberType: sr.familyMember.type as FamilyMemberType,
          safeTimeHours: sr.safeTimeHours,
          safeAt: sr.safeAt.toISOString(),
        })),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }

    const body: CreateCalculationRequest = await request.json();

    // 검사 정보 조회 (내장 + 커스텀)
    const examination = DEFAULT_EXAMINATIONS.find((e) => e.id === body.examinationId);
    if (!examination) {
      return NextResponse.json({ error: "Examination not found" }, { status: 400 });
    }

    const nuclide = NUCLIDES[examination.nuclideId];
    if (!nuclide) {
      return NextResponse.json({ error: "Nuclide not found" }, { status: 400 });
    }

    // 유효반감기 계산
    let biologicalHL = examination.biologicalHalfLifeHours;
    if (biologicalHL && (body.patientAge || body.patientWeight || body.patientSex)) {
      biologicalHL = adjustBiologicalHalfLife(biologicalHL, {
        sex: (body.patientSex as "male" | "female" | "unspecified") ?? "unspecified",
        age: body.patientAge ?? null,
        weight: body.patientWeight ?? null,
      });
    }
    const effectiveHL = calcEffectiveHalfLife(nuclide.halfLifeHours, biologicalHL);

    // 환자 유효선량
    const doseCoeff = PATIENT_DOSE_COEFFICIENTS[body.examinationId];
    const effectiveDoseMSv = doseCoeff
      ? calcPatientEffectiveDose(body.administeredDoseMBq, doseCoeff.effectiveDosePerMBq)
      : undefined;

    // 가족 구성원 조회
    const familyMembers = await prisma.familyMember.findMany({
      where: { sessionId },
    });

    // 계산 생성
    const adminTime = new Date(body.administrationTime);
    const calculation = await prisma.calculation.create({
      data: {
        sessionId,
        examinationId: body.examinationId,
        examinationName: examination.name,
        nuclideId: nuclide.id,
        nuclideSymbol: nuclide.symbol,
        administeredDoseMBq: body.administeredDoseMBq,
        administrationTime: adminTime,
        distanceM: body.distanceM,
        patientSex: body.patientSex,
        patientAge: body.patientAge,
        patientWeight: body.patientWeight,
        effectiveHalfLifeH: effectiveHL,
        effectiveDoseMSv,
      },
    });

    // 배설 프로파일
    const excretionProfile = doseCoeff?.excretionProfile;
    // 안전 시간 계산 시: 배설 프로파일 있으면 물리적 반감기 사용, 없으면 유효반감기
    const safeTimeHL = excretionProfile?.length ? nuclide.halfLifeHours : effectiveHL;

    // 가족별 안전 시간 계산 + SafetyResult 생성
    const safetyResults = [];
    const notificationInputs = [];

    for (const member of familyMembers) {
      const safeTimeHours = calcSafeTime(
        body.administeredDoseMBq,
        nuclide.gammaConstant,
        member.doseRateLimit,
        body.distanceM,
        safeTimeHL,
        excretionProfile,
      );

      const safeAt = new Date(adminTime.getTime() + safeTimeHours * 60 * 60 * 1000);

      const sr = await prisma.safetyResult.create({
        data: {
          calculationId: calculation.id,
          familyMemberId: member.id,
          safeTimeHours,
          safeAt,
        },
      });

      safetyResults.push({
        id: sr.id,
        familyMemberId: member.id,
        familyMemberNickname: member.nickname,
        familyMemberType: member.type as FamilyMemberType,
        safeTimeHours,
        safeAt: safeAt.toISOString(),
      });

      notificationInputs.push({
        calculationId: calculation.id,
        familyMemberNickname: member.nickname,
        familyMemberType: member.type,
        safeAt,
      });
    }

    // 알림 스케줄 생성
    await createNotificationSchedule(calculation.id, notificationInputs, examination.name);

    return NextResponse.json({
      data: {
        id: calculation.id,
        examinationId: calculation.examinationId,
        examinationName: calculation.examinationName,
        nuclideId: calculation.nuclideId,
        nuclideSymbol: calculation.nuclideSymbol,
        administeredDoseMBq: calculation.administeredDoseMBq,
        administrationTime: calculation.administrationTime.toISOString(),
        distanceM: calculation.distanceM,
        patientSex: calculation.patientSex,
        patientAge: calculation.patientAge,
        patientWeight: calculation.patientWeight,
        effectiveHalfLifeH: calculation.effectiveHalfLifeH,
        effectiveDoseMSv: calculation.effectiveDoseMSv,
        createdAt: calculation.createdAt.toISOString(),
        safetyResults,
      },
    });
  } catch (err) {
    console.error("Calculation error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
