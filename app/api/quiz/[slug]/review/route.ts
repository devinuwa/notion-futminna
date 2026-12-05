import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const schema = z.object({
  attemptId: z.string().uuid(),
});

// POST /api/quiz/[slug]/review
// After the admin ends the quiz, a player can fetch the full review:
// every question, the correct answer, their own pick and their points.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the request." }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("id, status, title")
    .eq("slug", slug)
    .maybeSingle();
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  if (quiz.status !== "ended") {
    return NextResponse.json(
      { error: "Answers are revealed when the host ends the quiz." },
      { status: 400 },
    );
  }

  const { data: attempt } = await supabase
    .from("quiz_attempts")
    .select("id, player_name, score, correct_count")
    .eq("id", parsed.data.attemptId)
    .eq("quiz_id", quiz.id)
    .maybeSingle();
  if (!attempt) {
    return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
  }

  const { data: questions } = await supabase
    .from("quiz_questions")
    .select("*")
    .eq("quiz_id", quiz.id)
    .order("position", { ascending: true });
  const { data: answers } = await supabase
    .from("quiz_answers")
    .select("*")
    .eq("attempt_id", attempt.id);
  const byQuestion = new Map((answers || []).map((a) => [a.question_id, a]));

  const review = (questions || []).map((q) => {
    const a = byQuestion.get(q.id);
    return {
      question: q.question,
      options: q.options as string[],
      correctIndex: q.correct_index,
      chosenIndex: a ? a.chosen_index : null,
      correct: a ? a.correct : false,
      points: a ? a.points : 0,
    };
  });

  return NextResponse.json({
    ok: true,
    playerName: attempt.player_name,
    score: attempt.score,
    correctCount: attempt.correct_count,
    questionCount: review.length,
    review,
  });
}
