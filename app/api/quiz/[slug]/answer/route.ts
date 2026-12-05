import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { pointsForAnswer } from "@/lib/quiz";

export const dynamic = "force-dynamic";

const schema = z.object({
  attemptId: z.string().uuid(),
  questionId: z.string().uuid(),
  chosenIndex: z.number().int().min(0).max(3).nullable(),
  timeMs: z.number().int().min(0).max(120000),
});

// POST /api/quiz/[slug]/answer
// Scores one answer on the server. The client reports which option was
// picked and how long it took; points are computed here from the stored
// correct answer, so scores cannot be forged from the browser. A small
// grace window covers network lag; anything beyond the limit counts as
// a timeout.
const GRACE_MS = 2000;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  if (!rateLimit(`quiz-answer:${clientIp(req)}`, 300, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again in a while." },
      { status: 429 },
    );
  }
  const { slug } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the answer." }, { status: 400 });
  }
  const { attemptId, questionId, chosenIndex, timeMs } = parsed.data;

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
      { error: "This quiz has ended." },
      { status: 400 },
    );
  }

  const { data: attempt } = await supabase
    .from("quiz_attempts")
    .select("*")
    .eq("id", attemptId)
    .eq("quiz_id", quiz.id)
    .maybeSingle();
  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }
  if (attempt.finished_at) {
    return NextResponse.json(
      { error: "This attempt is already finished." },
      { status: 400 },
    );
  }

  const { data: question } = await supabase
    .from("quiz_questions")
    .select("*")
    .eq("id", questionId)
    .eq("quiz_id", quiz.id)
    .maybeSingle();
  if (!question) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  const limitMs = question.time_limit * 1000;
  const timedOut = chosenIndex === null || timeMs > limitMs + GRACE_MS;
  const correct = !timedOut && chosenIndex === question.correct_index;
  const effectiveMs = timedOut ? limitMs : Math.min(timeMs, limitMs);
  const points = pointsForAnswer(correct, effectiveMs, question.time_limit);

  const { error: insertError } = await supabase.from("quiz_answers").insert({
    attempt_id: attemptId,
    question_id: questionId,
    chosen_index: timedOut ? null : chosenIndex,
    correct,
    points,
    time_ms: effectiveMs,
  });
  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json(
        { error: "That question was already answered." },
        { status: 409 },
      );
    }
    console.error("quiz answer insert failed", insertError);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }

  const newScore = attempt.score + points;
  const newCorrect = attempt.correct_count + (correct ? 1 : 0);
  const newTime = attempt.total_time_ms + effectiveMs;
  await supabase
    .from("quiz_attempts")
    .update({
      score: newScore,
      correct_count: newCorrect,
      total_time_ms: newTime,
    })
    .eq("id", attemptId);

  const { count: answeredCount } = await supabase
    .from("quiz_answers")
    .select("id", { count: "exact", head: true })
    .eq("attempt_id", attemptId);
  const { count: questionCount } = await supabase
    .from("quiz_questions")
    .select("id", { count: "exact", head: true })
    .eq("quiz_id", quiz.id);

  let finished = false;
  if ((answeredCount ?? 0) >= (questionCount ?? 0)) {
    await supabase
      .from("quiz_attempts")
      .update({ finished_at: new Date().toISOString() })
      .eq("id", attemptId);
    finished = true;
  }

  return NextResponse.json({
    ok: true,
    correct,
    timedOut,
    points,
    totalScore: newScore,
    correctCount: newCorrect,
    answeredCount: answeredCount ?? 0,
    questionCount: questionCount ?? 0,
    finished,
  });
}
