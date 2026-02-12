import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { CreateFamilyMemberRequest } from "@/types/api";
import type { FamilyMemberType } from "@/types/family";
import { FAMILY_MEMBER_TYPES } from "@/types/family";

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
    }

    const members = await prisma.familyMember.findMany({
      where: { sessionId },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      data: members.map((m) => ({
        id: m.id,
        type: m.type as FamilyMemberType,
        nickname: m.nickname,
        doseRateLimit: m.doseRateLimit,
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

    const body: CreateFamilyMemberRequest = await request.json();

    const typeInfo = FAMILY_MEMBER_TYPES.find((t) => t.type === body.type);
    if (!typeInfo) {
      return NextResponse.json({ error: "Invalid family member type" }, { status: 400 });
    }

    const member = await prisma.familyMember.create({
      data: {
        sessionId,
        type: body.type,
        nickname: body.nickname || typeInfo.label,
        doseRateLimit: typeInfo.doseRateLimit,
      },
    });

    return NextResponse.json({
      data: {
        id: member.id,
        type: member.type as FamilyMemberType,
        nickname: member.nickname,
        doseRateLimit: member.doseRateLimit,
      },
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
