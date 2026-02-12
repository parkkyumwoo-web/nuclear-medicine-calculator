import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { FamilyMemberType } from "@/types/family";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const calculation = await prisma.calculation.findUnique({
      where: { id },
      include: {
        safetyResults: {
          include: { familyMember: true },
        },
      },
    });

    if (!calculation) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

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
        safetyResults: calculation.safetyResults.map((sr) => ({
          id: sr.id,
          familyMemberId: sr.familyMemberId,
          familyMemberNickname: sr.familyMember.nickname,
          familyMemberType: sr.familyMember.type as FamilyMemberType,
          safeTimeHours: sr.safeTimeHours,
          safeAt: sr.safeAt.toISOString(),
        })),
      },
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await prisma.calculation.delete({ where: { id } });
    return NextResponse.json({ data: { success: true } });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
