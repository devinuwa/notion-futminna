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
//
// Database work is three round trips: one parallel batch of reads
// (quiz with its question count, attempt, question, answers so far),
// the answer insert, and one attempt update that also stamps
// finished_at on the last question. It used to be seven or eight
// sequential queries, which is what made a hall full of players slow.
//
// Rate limits: per attempt, so one player cannot flood, plus a high
// per-IP ceiling. The old limit was 300/hour per IP, which a whole hall
// on one Wi-Fi would have exhausted between them.
const GRACE_MS = 2000;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the answer." }, { status: 400 });
  }
  const { attemptId, questionId, chosenIndex, timeMs } = parsed.data;

  if (
    !rateLimit(`quiz-answer-attempt:${attemptId}`, 120, 60 * 60 * 1000) ||
    !rateLimit(`quiz-answer-ip:${clientIp(req)}`, 5000, 60 * 60 * 1000)
  ) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again in a while." },
      { status: 429 },
    );
  }

  const supabase = createAdminClient();
  const [quizRes, attemptRes, questionRes, answeredRes] = await Promise.all([
    supabase
      .from("quizzes")
      .select("id, status, quiz_questions(count)")
      .eq("slug", slug)
      .maybeSingle(),
    supabase
      .from("quiz_attempts")
      .select("id, quiz_id, score, correct_count, total_time_ms, finished_at")
      .eq("id", attemptId)
      .maybeSingle(),
    supabase
      .from("quiz_questions")
      .select("id, quiz_id, correct_index, time_limit")
      .eq("id", questionId)
      .maybeSingle(),
    supabase
      .from("quiz_answers")
      .select("id", { count: "exact", head: true })
      .eq("attempt_id", attemptId),
  ]);

  const quiz = quizRes.data;
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  if (quiz.status !== "live") {
    return NextResponse.json(
      { error: "This quiz has ended." },
      { status: 400 },
    );
  }

  const attempt = attemptRes.data;
  if (!attempt || attempt.quiz_id !== quiz.id) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }
  if (attempt.finished_at) {
    return NextResponse.json(
      { error: "This attempt is already finished." },
      { status: 400 },
    );
  }

  const question = questionRes.data;
  if (!question || question.quiz_id !== quiz.id) {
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

  const questionCount = quiz.quiz_questions?.[0]?.count ?? 0;
  const answeredCount = (answeredRes.count ?? 0) + 1;
  const finished = questionCount > 0 && answeredCount >= questionCount;
  const newScore = attempt.score + points;
  const newCorrect = attempt.correct_count + (correct ? 1 : 0);
  const newTime = attempt.total_time_ms + effectiveMs;
  const { error: updateError } = await supabase
    .from("quiz_attempts")
    .update({
      score: newScore,
      correct_count: newCorrect,
      total_time_ms: newTime,
      ...(finished ? { finished_at: new Date().toISOString() } : {}),
    })
    .eq("id", attemptId);
  if (updateError) {
    console.error("quiz attempt update failed", updateError);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    correct,
    timedOut,
    points,
    totalScore: newScore,
    correctCount: newCorrect,
    answeredCount,
    questionCount,
    finished,
  });
}
