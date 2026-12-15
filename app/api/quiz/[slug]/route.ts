import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { rankAttempts } from "@/lib/quiz";
import { TtlCache } from "@/lib/ttl-cache";
import type { QuizAttemptRow } from "@/lib/types";

export const dynamic = "force-dynamic";

// GET /api/quiz/[slug]
// Public state of a quiz. While live, questions are served WITHOUT the
// correct answers. When ended, the same payload includes the correct
// answers (for the review) and the final leaderboard.
//
// Waiting players poll this every 8 seconds, so with 100 players it is
// the hottest read on the site. The payload is cached for 3 seconds
// (in-memory per instance, plus CDN s-maxage): a status change such as
// the host ending the quiz shows up at most 3 seconds later, and the
// answer endpoint still checks the database fresh before scoring, so a
// cached "live" can never accept a late answer. Draft or missing quizzes
// are never cached, so publishing shows up immediately on refresh.
const stateCache = new TtlCache<object | null>(3000);

async function loadQuizState(slug: string): Promise<object | null> {
  const supabase = createAdminClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select(
      "id, slug, title, description, status, quiz_questions(id, position, question, options, time_limit, correct_index)",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!quiz || quiz.status === "draft") return null;

  const ended = quiz.status === "ended";
  const questions = [...(quiz.quiz_questions || [])].sort(
    (a, b) => a.position - b.position,
  );
  const safeQuestions = questions.map((q) => ({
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
      .select(
        "id, player_name, member_id, score, correct_count, total_time_ms, finished_at",
      )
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

  return {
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
  };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const state = await stateCache.getOrLoad(
    slug,
    () => loadQuizState(slug),
    (value) => value !== null,
  );
  if (!state) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  return NextResponse.json(state, {
    headers: { "Cache-Control": "public, s-maxage=3" },
  });
}
