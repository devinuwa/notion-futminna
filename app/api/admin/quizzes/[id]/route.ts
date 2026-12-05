import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";

export const dynamic = "force-dynamic";

// GET /api/admin/quizzes/[id] — one quiz with its questions (admin view,
// correct answers included).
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
  const { data: questions } = await supabase
    .from("quiz_questions")
    .select("*")
    .eq("quiz_id", id)
    .order("position", { ascending: true });
  return NextResponse.json({ ok: true, quiz, questions: questions || [] });
}

const questionSchema = z.object({
  question: z.string().trim().min(1).max(300),
  options: z.array(z.string().trim().min(1).max(120)).length(4),
  correct_index: z.number().int().min(0).max(3),
  time_limit: z.number().int().min(5).max(120).default(15),
});

const updateSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  questions: z.array(questionSchema).max(50),
});

// PUT /api/admin/quizzes/[id] — update title, description and the full
// question set. Questions can only be replaced while the quiz is a draft
// or live with no finished players; once anyone has finished, the set is
// frozen so the leaderboard stays fair.
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const { id } = await params;

  const parsed = updateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return badRequest("Check the quiz and its questions, then try again.");
  }

  const supabase = createAdminClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }
  if (quiz.status === "ended") {
    return badRequest("This quiz has ended. Its questions are locked.");
  }
  const { count: finishedCount } = await supabase
    .from("quiz_attempts")
    .select("id", { count: "exact", head: true })
    .eq("quiz_id", id)
    .not("finished_at", "is", null);
  if ((finishedCount ?? 0) > 0) {
    return badRequest(
      "Players have already finished this quiz, so its questions are locked.",
    );
  }

  const { error: quizError } = await supabase
    .from("quizzes")
    .update({
      title: parsed.data.title,
      description: parsed.data.description || null,
    })
    .eq("id", id);
  if (quizError) return serverError();

  const { error: deleteError } = await supabase
    .from("quiz_questions")
    .delete()
    .eq("quiz_id", id);
  if (deleteError) return serverError();

  if (parsed.data.questions.length > 0) {
    const rows = parsed.data.questions.map((q, i) => ({
      quiz_id: id,
      position: i + 1,
      question: q.question,
      options: q.options,
      correct_index: q.correct_index,
      time_limit: q.time_limit,
    }));
    const { error: insertError } = await supabase
      .from("quiz_questions")
      .insert(rows);
    if (insertError) return serverError();
  }

  return NextResponse.json({ ok: true });
}

// DELETE /api/admin/quizzes/[id] — removes the quiz, its questions and
// all attempts (cascade).
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const { id } = await params;

  const supabase = createAdminClient();
  const { error } = await supabase.from("quizzes").delete().eq("id", id);
  if (error) return serverError();
  return NextResponse.json({ ok: true });
}
