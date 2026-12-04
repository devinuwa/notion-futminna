import { NextResponse } from "next/server";
import { getMemberCount } from "@/lib/data";

export const dynamic = "force-dynamic";

// Returns ONLY the member count. The members table itself is never exposed.
export async function GET() {
  const count = await getMemberCount();
  return NextResponse.json(
    { count },
    { headers: { "Cache-Control": "no-store" } },
  );
}
