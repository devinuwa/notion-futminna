import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, serverError } from "@/lib/api";
import { rankAttempts } from "@/lib/quiz";
import type { QuizAttemptRow } from "@/lib/types";

export const dynamic = "force-dynamic";

// GET /api/admin/quizzes/[id]/leaderboard
// Every finished attempt, ranked, with member details for the winners so
// the admin can publish them and generate the spotlight flyer.
export async function GET(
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

  const { data: attempts, error } = await supabase
    .from("quiz_attempts")
    .select("*")
    .eq("quiz_id", id)
    .not("finished_at", "is", null);
  if (error) return serverError();

  const ranked = rankAttempts((attempts || []) as QuizAttemptRow[]);

  const memberIds = ranked
    .map((a) => a.member_id)
    .filter((v): v is string => !!v);
  const memberById = new Map<
    string,
    { department: string | null; photo: string | null }
  >();
  if (memberIds.length > 0) {
    const { data: members } = await supabase
      .from("members")
      .select("id, department, profile_photo_path")
      .in("id", memberIds);
    for (const m of members || []) {
      memberById.set(m.id, {
        department: m.department,
        photo: m.profile_photo_path,
      });
    }
  }

  const leaderboard = ranked.map((a, i) => ({
    rank: i + 1,
    attemptId: a.id,
    name: a.player_name,
    memberId: a.member_id,
    department: a.member_id
      ? memberById.get(a.member_id)?.department ?? null
      : null,
    photo: a.member_id ? memberById.get(a.member_id)?.photo ?? null : null,
    score: a.score,
    correctCount: a.correct_count,
    totalTimeMs: a.total_time_ms,
  }));

  return NextResponse.json({
    ok: true,
    quiz: {
      id: quiz.id,
      slug: quiz.slug,
      title: quiz.title,
      status: quiz.status,
      winnersPublishedAt: quiz.winners_published_at,
    },
    leaderboard,
  });
}
