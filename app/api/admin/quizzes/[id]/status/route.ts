import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";

export const dynamic = "force-dynamic";

const schema = z.object({
  status: z.enum(["live", "ended", "draft"]),
});

// POST /api/admin/quizzes/[id]/status
// live = publish and open for play (needs at least one question).
// ended = close play, freeze the leaderboard and reveal the answers.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const { id } = await params;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest("Unknown status.");

  const supabase = createAdminClient();
  const { data: quiz } = await supabase
    .from("quizzes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
  }

  if (parsed.data.status === "live") {
    const { count } = await supabase
      .from("quiz_questions")
      .select("id", { count: "exact", head: true })
      .eq("quiz_id", id);
    if ((count ?? 0) === 0) {
      return badRequest("Add at least one question before publishing.");
    }
  }

  const patch: Record<string, unknown> = { status: parsed.data.status };
  if (parsed.data.status === "ended") {
    patch.ended_at = new Date().toISOString();
  }
  if (parsed.data.status === "live") {
    patch.ended_at = null;
  }

  const { error } = await supabase.from("quizzes").update(patch).eq("id", id);
  if (error) return serverError();
  return NextResponse.json({ ok: true, status: parsed.data.status });
}
