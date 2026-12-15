import { NextResponse } from "next/server";
import { checkHealth } from "../../../lib/health";
export const dynamic = "force-dynamic";

// Public health check. The result may be up to 5 seconds old (in-memory
// cache plus CDN s-maxage) so bursts do not hammer the database. The
// Telegram monitor uses /api/monitor, which always checks fresh.
export async function GET() {
  const { healthy, checks } = await checkHealth({ cached: true });
  return NextResponse.json(
    { status: healthy ? "healthy" : "degraded", checks, time: new Date().toISOString() },
    {
      status: healthy ? 200 : 503,
      headers: { "Cache-Control": "public, s-maxage=5" },
    },
  );
}
