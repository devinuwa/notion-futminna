import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

// Health check: site up + database reachable. Used by uptime checks and
// the Telegram bot monitor. Returns 200 healthy, 503 degraded.
export async function GET() {
  const checks: Record<string, string> = { site: "ok" };
  let healthy = true;
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("supabase env missing");
    const supabase = createClient(url, key);
    const { error } = await supabase.from("member_count").select("*").limit(1);
    if (error) throw error;
    checks.database = "ok";
  } catch (e) {
    healthy = false;
    checks.database = e instanceof Error ? e.message : "error";
  }
  return NextResponse.json(
    { status: healthy ? "healthy" : "degraded", checks, time: new Date().toISOString() },
    { status: healthy ? 200 : 503 },
  );
}
