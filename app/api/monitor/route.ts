import { NextResponse } from "next/server";
import { checkHealth, healthMessage } from "../../../lib/health";
import { sendTelegramAlert } from "../../../lib/alerts";
export const dynamic = "force-dynamic";

// Scheduled monitor: alerts on Telegram automatically when unhealthy.
export async function GET() {
  const { healthy, checks } = await checkHealth();
  if (!healthy) await sendTelegramAlert("Health check failed", healthMessage(healthy, checks));
  return NextResponse.json({ status: healthy ? "healthy" : "degraded", checks });
}
