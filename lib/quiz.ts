// Pure helpers for the built-in quiz: scoring, ranking and slugs.
// Scoring is Kahoot-style: a correct answer earns up to 1000 points and
// faster answers earn more. The server is the only place scores are
// computed; the client never decides points.

export const MAX_POINTS_PER_QUESTION = 1000;

export function pointsForAnswer(
  correct: boolean,
  timeMs: number,
  timeLimitSeconds: number,
): number {
  if (!correct) return 0;
  const limitMs = Math.max(1, timeLimitSeconds) * 1000;
  const elapsed = Math.min(Math.max(0, timeMs), limitMs);
  // Full speed (instant) = 1000, at the limit = 500.
  return Math.round(
    MAX_POINTS_PER_QUESTION * (1 - 0.5 * (elapsed / limitMs)),
  );
}

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "quiz";
}

export interface RankedAttempt {
  id: string;
  player_name: string;
  member_id: string | null;
  score: number;
  correct_count: number;
  total_time_ms: number;
  finished_at: string | null;
}

// Rank by score, then by correct answers, then by total answer time
// (faster wins), then by who finished first.
export function rankAttempts<T extends RankedAttempt>(attempts: T[]): T[] {
  return [...attempts].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correct_count !== a.correct_count)
      return b.correct_count - a.correct_count;
    if (a.total_time_ms !== b.total_time_ms)
      return a.total_time_ms - b.total_time_ms;
    const af = a.finished_at ? Date.parse(a.finished_at) : Infinity;
    const bf = b.finished_at ? Date.parse(b.finished_at) : Infinity;
    return af - bf;
  });
}

export function placeLabel(place: number): string {
  if (place === 1) return "1ST";
  if (place === 2) return "2ND";
  if (place === 3) return "3RD";
  return `${place}TH`;
}
