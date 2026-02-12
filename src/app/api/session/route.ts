import { NextRequest, NextResponse } from "next/server";
import { getOrCreateSession } from "@/lib/session";
import type { CreateSessionRequest } from "@/types/api";
import type { SessionData } from "@/types/session";
import type { FamilyMemberType } from "@/types/family";

export async function POST(request: NextRequest) {
  try {
    const body: CreateSessionRequest = await request.json();

    if (!body.deviceId) {
      return NextResponse.json({ error: "deviceId is required" }, { status: 400 });
    }

    const session = await getOrCreateSession(body.deviceId);

    const data: SessionData = {
      id: session.id,
      deviceId: session.deviceId,
      familyMembers: session.familyMembers.map((m) => ({
        id: m.id,
        type: m.type as FamilyMemberType,
        nickname: m.nickname,
        doseRateLimit: m.doseRateLimit,
      })),
    };

    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
