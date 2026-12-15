import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { normaliseMemberRef } from "@/lib/member-ref";

export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().max(80).optional().or(z.literal("")),
  member_ref: z.string().trim().max(160).optional().or(z.literal("")),
  website: z.string().max(500).optional().or(z.literal("")), // honeypot
});

// POST /api/quiz/[slug]/start
// Creates a play attempt. Players either type a display name or identify
// themselves with their member ID or member email (one-tap for members).
export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  // 300/hour per IP: a hall of 100 players on one Wi-Fi shares one IP,
  // so the old 30/hour would have turned most of them away at the door.
  if (!rateLimit(`quiz-start:${clientIp(req)}`, 300, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again in a while." },
      { status: 429 },
    );
  }
  const { slug } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form." }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ ok: true }); // honeypot

  const supabase = createAdminClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("id, status")
    .eq("slug", slug)
    .maybeSingle();
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  if (quiz.status !== "live") {
    return NextResponse.json(
      { error: "This quiz is not open for play right now." },
      { status: 400 },
    );
  }

  let playerName = (parsed.data.name || "").trim();
  let memberId: string | null = null;

  if (parsed.data.member_ref) {
    const ref = normaliseMemberRef(parsed.data.member_ref);
    if (!ref) {
      return NextResponse.json(
        { error: "Enter a member ID like NFM-26-0001, or your member email." },
        { status: 400 },
      );
    }
    const base = supabase.from("members").select("id, full_name");
    const { data: member } = await (ref.kind === "code"
      ? base.eq("member_code", ref.value)
      : base.eq("email", ref.value)
    ).maybeSingle();
    if (!member) {
      return NextResponse.json(
        { error: "We could not find a member with that ID or email." },
        { status: 404 },
      );
    }
    memberId = member.id;
    playerName = member.full_name;
  }

  if (!playerName) {
    return NextResponse.json(
      { error: "Enter your name, or your member ID or email." },
      { status: 400 },
    );
  }

  const { data: attempt, error } = await supabase
    .from("quiz_attempts")
    .insert({ quiz_id: quiz.id, player_name: playerName, member_id: memberId })
    .select("id, player_name")
    .single();
  if (error || !attempt) {
    console.error("quiz start failed", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    attemptId: attempt.id,
    playerName: attempt.player_name,
    isMember: !!memberId,
  });
}
