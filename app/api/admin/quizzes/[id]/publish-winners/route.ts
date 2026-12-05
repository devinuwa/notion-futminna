import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";
import { rankAttempts } from "@/lib/quiz";
import type { QuizAttemptRow } from "@/lib/types";

export const dynamic = "force-dynamic";

// POST /api/admin/quizzes/[id]/publish-winners
// Writes the top 3 finishers into quiz_winners so they appear in the
// Winners tab on the public site. Runs once per quiz.
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const { id } = await params;

  const supabase = createAdminClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  if (quiz.status !== "ended") {
    return badRequest("End the quiz before publishing its winners.");
  }
  if (quiz.winners_published_at) {
    return badRequest("The winners of this quiz are already on the main site.");
  }

  const { data: attempts } = await supabase
    .from("quiz_attempts")
    .select("*")
    .eq("quiz_id", id)
    .not("finished_at", "is", null);
  const top = rankAttempts((attempts || []) as QuizAttemptRow[]).slice(0, 3);
  if (top.length === 0) {
    return badRequest("Nobody has finished this quiz yet.");
  }

  const memberById = new Map<string, string | null>();
  const memberIds = top.map((a) => a.member_id).filter((v): v is string => !!v);
  if (memberIds.length > 0) {
    const { data: members } = await supabase
      .from("members")
      .select("id, profile_photo_path")
      .in("id", memberIds);
    for (const m of members || []) memberById.set(m.id, m.profile_photo_path);
  }

  const today = new Date().toISOString().slice(0, 10);
  const rows = top.map((a) => ({
    name: a.player_name,
    quiz_title: quiz.title,
    points: a.score,
    date: today,
    photo: a.member_id ? memberById.get(a.member_id) ?? null : null,
  }));
  const { error } = await supabase.from("quiz_winners").insert(rows);
  if (error) return serverError();

  await supabase
    .from("quizzes")
    .update({ winners_published_at: new Date().toISOString() })
    .eq("id", id);

  return NextResponse.json({ ok: true, published: rows.length });
}
