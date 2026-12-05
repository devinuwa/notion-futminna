import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { levelLabel, normaliseMemberRef } from "@/lib/member-ref";

export const dynamic = "force-dynamic";

const schema = z.object({
  ref: z.string().trim().min(1).max(160),
});

// POST /api/members/lookup
// Lets a member confirm who they are before registering for an event:
// they enter their member ID or email and get back their own name,
// department and level. Exact matches only, rate limited, and the email
// address itself is never returned.
export async function POST(req: Request) {
  if (!rateLimit(`member-lookup:${clientIp(req)}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again in a while." },
      { status: 429 },
    );
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form." }, { status: 400 });
  }
  const ref = normaliseMemberRef(parsed.data.ref);
  if (!ref) {
    return NextResponse.json(
      { error: "Enter a member ID like NFM-26-0001, or your member email." },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();
  const base = supabase
    .from("members")
    .select("full_name, member_code, department, level");
  const { data: member } = await (ref.kind === "code"
    ? base.eq("member_code", ref.value)
    : base.eq("email", ref.value)
  ).maybeSingle();

  if (!member) {
    return NextResponse.json(
      {
        error:
          "We could not find a member with that ID or email. Check it, or register as a guest.",
      },
      { status: 404 },
    );
  }

  return NextResponse.json({
    ok: true,
    name: member.full_name,
    firstName: String(member.full_name).trim().split(/\s+/)[0],
    memberCode: member.member_code,
    department: member.department || null,
    level: levelLabel(member.level),
  });
}
