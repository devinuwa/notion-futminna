import EventsEditor from "@/components/EventsEditor";
import { createAdminClient } from "@/lib/supabase/admin";
import type { EventRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  let events: EventRow[] = [];
  const regCounts: Record<string, number> = {};
  const checkinCounts: Record<string, number> = {};
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("events")
      .select("*")
      .order("starts_at", { ascending: false });
    events = (data || []) as EventRow[];
    const { data: regs } = await supabase
      .from("registrations")
      .select("event_id, checked_in_at");
    for (const r of regs || []) {
      regCounts[r.event_id] = (regCounts[r.event_id] || 0) + 1;
      if (r.checked_in_at) checkinCounts[r.event_id] = (checkinCounts[r.event_id] || 0) + 1;
    }
  } catch {
    // Render with empty lists; the editor shows its empty state.
  }

  return (
    <div>
      <h1 className="font-display text-[26px]">Events</h1>
      <p className="mt-1 text-[14px] text-muted">
        Create and publish events. Published events get a public registration
        link on this site — no Luma needed.
      </p>
      <div className="mt-6">
        <EventsEditor initial={events} regCounts={regCounts} checkinCounts={checkinCounts} />
      </div>
    </div>
  );
}
