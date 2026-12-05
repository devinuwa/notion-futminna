import QuizPlay from "@/components/QuizPlay";

export const dynamic = "force-dynamic";

export default async function QuizPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <QuizPlay slug={slug} />;
}
