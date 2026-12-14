import { NextResponse } from "next/server";
import { checkHealth } from "../../../lib/health";
export const dynamic = "force-dynamic";
export async function GET() {
  const { healthy, checks } = await checkHealth();
  return NextResponse.json(
    { status: healthy ? "healthy" : "degraded", checks, time: new Date().toISOString() },
    { status: healthy ? 200 : 503 },
  );
}
