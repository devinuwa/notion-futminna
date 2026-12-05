import QuizAdmin, { type QuizListRow } from "@/components/QuizAdmin";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminQuizPage() {
  let quizzes: QuizListRow[] = [];
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("quizzes")
      .select("*")
      .order("created_at", { ascending: false });
    const rows = data || [];
    quizzes = await Promise.all(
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
        return {
          ...q,
          questionCount: questionCount ?? 0,
          playerCount: playerCount ?? 0,
        } as QuizListRow;
      }),
    );
  } catch {
    quizzes = [];
  }
  return <QuizAdmin initialQuizzes={quizzes} />;
}
