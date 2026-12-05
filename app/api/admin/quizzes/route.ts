import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";
import { slugifyTitle } from "@/lib/quiz";

export const dynamic = "force-dynamic";

// GET /api/admin/quizzes — list quizzes with question and player counts.
export async function GET() {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;

  const supabase = createAdminClient();
  const { data: quizzes, error } = await supabase
    .from("quizzes")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return serverError();

  const rows = quizzes || [];
  const counts = await Promise.all(
    rows.map(async (q) => {
      const [{ count: questionCount }, { count: playerCount }] =
        await Promise.all([
          supabase
            .from("quiz_questions")
            .select("id", { count: "exact", head: true })
            .eq("quiz_id", q.id),
          supabase
            .from("quiz_attempts")
            .select("id", { count: "exact", head: true })
            .eq("quiz_id", q.id)
            .not("finished_at", "is", null),
        ]);
      return { ...q, questionCount: questionCount ?? 0, playerCount: playerCount ?? 0 };
    }),
  );
  return NextResponse.json({ ok: true, quizzes: counts });
}

const createSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
});

// POST /api/admin/quizzes — create a draft quiz.
export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest("Give the quiz a title first.");

  const supabase = createAdminClient();
  const base = slugifyTitle(parsed.data.title);
  let slug = base;
  let n = 1;
  for (;;) {
    const { data } = await supabase
      .from("quizzes")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (!data) break;
    n += 1;
    slug = `${base}-${n}`;
  }

  const { data: quiz, error } = await supabase
    .from("quizzes")
    .insert({
      slug,
      title: parsed.data.title,
      description: parsed.data.description || null,
      status: "draft",
      created_by: guard.email,
    })
    .select("*")
    .single();
  if (error || !quiz) return serverError();
  return NextResponse.json({ ok: true, quiz });
}
