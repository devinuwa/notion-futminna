import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { rankAttempts } from "@/lib/quiz";
import type { QuizAttemptRow } from "@/lib/types";

export const dynamic = "force-dynamic";

// GET /api/quiz/[slug]
// Public state of a quiz. While live, questions are served WITHOUT the
// correct answers. When ended, the same payload includes the correct
// answers (for the review) and the final leaderboard.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const supabase = createAdminClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (!quiz || quiz.status === "draft") {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }

  const { data: questions } = await supabase
    .from("quiz_questions")
    .select("*")
    .eq("quiz_id", quiz.id)
    .order("position", { ascending: true });

  const ended = quiz.status === "ended";
  const safeQuestions = (questions || []).map((q) => ({
    id: q.id,
    position: q.position,
    question: q.question,
    options: q.options as string[],
    timeLimit: q.time_limit,
    ...(ended ? { correctIndex: q.correct_index } : {}),
  }));

  let leaderboard: {
    rank: number;
    name: string;
    score: number;
    correctCount: number;
  }[] = [];
  let playerCount = 0;
  if (ended) {
    const { data: attempts } = await supabase
      .from("quiz_attempts")
      .select("*")
      .eq("quiz_id", quiz.id)
      .not("finished_at", "is", null);
    const ranked = rankAttempts((attempts || []) as QuizAttemptRow[]);
    playerCount = ranked.length;
    leaderboard = ranked.slice(0, 10).map((a, i) => ({
      rank: i + 1,
      name: a.player_name,
      score: a.score,
      correctCount: a.correct_count,
    }));
  }

  return NextResponse.json({
    ok: true,
    quiz: {
      slug: quiz.slug,
      title: quiz.title,
      description: quiz.description,
      status: quiz.status,
      questionCount: safeQuestions.length,
    },
    questions: safeQuestions,
    leaderboard,
    playerCount,
  });
}
