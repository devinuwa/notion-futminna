import { createPublicClient } from "@/lib/supabase/public";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AnnouncementRow, EventRow, QuizWinnerRow } from "@/lib/types";

// Public reads. Each helper degrades to an empty result if the database is
// unreachable, so pages render their designed empty states instead of errors.

export async function getMemberCount(): Promise<number> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("member_count")
      .select("count")
      .single();
    if (error || !data) return 0;
    return (data as { count: number }).count ?? 0;
  } catch {
    return 0;
  }
}

export async function getMemberCountAdmin(): Promise<number> {
  try {
    const supabase = createAdminClient();
    const { count, error } = await supabase
      .from("members")
      .select("id", { count: "exact", head: true });
    if (error) return 0;
    return count ?? 0;
  } catch {
    return 0;
  }
}

export async function getEvents(): Promise<EventRow[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .in("status", ["published", "past"])
      .order("starts_at", { ascending: false });
    if (error || !data) return [];
    return data as EventRow[];
  } catch {
    return [];
  }
}

export async function getEventBySlug(slug: string): Promise<EventRow | null> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("slug", slug)
      .in("status", ["published", "past"])
      .single();
    if (error || !data) return null;
    return data as EventRow;
  } catch {
    return null;
  }
}

export async function getAnnouncements(): Promise<AnnouncementRow[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("announcements")
      .select("*")
      .order("pinned", { ascending: false })
      .order("published_at", { ascending: false });
    if (error || !data) return [];
    return data as AnnouncementRow[];
  } catch {
    return [];
  }
}

export async function getWinners(): Promise<QuizWinnerRow[]> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("quiz_winners")
      .select("*")
      .order("date", { ascending: false });
    if (error || !data) return [];
    return data as QuizWinnerRow[];
  } catch {
    return [];
  }
}

// Splits events into upcoming (published, not ended) and past, using the
// check-in close as the "ended" point (start + 4h), matching M6's window.
export function splitEvents(events: EventRow[]): {
  upcoming: EventRow[];
  past: EventRow[];
} {
  const now = Date.now();
  const upcoming = events
    .filter(
      (e) =>
        e.status === "published" &&
        new Date(e.starts_at).getTime() >= now - 4 * 60 * 60 * 1000,
    )
    .sort((a, b) => +new Date(a.starts_at) - +new Date(b.starts_at));
  const past = events.filter((e) => !upcoming.includes(e));
  return { upcoming, past };
}
