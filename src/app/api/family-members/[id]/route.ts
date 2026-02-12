import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { UpdateFamilyMemberRequest } from "@/types/api";
import type { FamilyMemberType } from "@/types/family";
import { FAMILY_MEMBER_TYPES } from "@/types/family";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body: UpdateFamilyMemberRequest = await request.json();

    const updateData: Record<string, unknown> = {};
    if (body.nickname) updateData.nickname = body.nickname;
    if (body.type) {
      const typeInfo = FAMILY_MEMBER_TYPES.find((t) => t.type === body.type);
      if (!typeInfo) {
        return NextResponse.json({ error: "Invalid type" }, { status: 400 });
      }
      updateData.type = body.type;
      updateData.doseRateLimit = typeInfo.doseRateLimit;
    }

    const member = await prisma.familyMember.update({
      where: { id },
      data: updateData,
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await prisma.familyMember.delete({ where: { id } });
    return NextResponse.json({ data: { success: true } });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
