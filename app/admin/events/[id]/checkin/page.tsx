import Link from "next/link";
import { notFound } from "next/navigation";
import AdminCheckin from "@/components/AdminCheckin";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatEventDate, formatEventTime } from "@/lib/format";
import type { EventRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export interface AttendeeRow {
  id: string;
  name: string;
  detail: string;
  ticket_code: string;
  checked_in_at: string | null;
  method: string | null;
}

export default async function AdminEventCheckinPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let event: EventRow | null = null;
  let attendees: AttendeeRow[] = [];
  try {
    const supabase = createAdminClient();
    const { data: ev } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    event = (ev as EventRow) || null;
    if (event) {
      const { data } = await supabase
        .from("registrations")
        .select(
          "id, ticket_code, checked_in_at, method, guest_name, guest_email, member:members(full_name, email, member_code)",
        )
        .eq("event_id", id)
        .order("created_at", { ascending: true });
      attendees = ((data || []) as unknown as Array<{
        id: string;
        ticket_code: string;
        checked_in_at: string | null;
        method: string | null;
        guest_name: string | null;
        guest_email: string | null;
        member: { full_name: string; email: string; member_code: string | null } | null;
      }>).map((r) => ({
        id: r.id,
        name: r.member?.full_name || r.guest_name || "Guest",
        detail: r.member
          ? `${r.member.member_code || ""} · ${r.member.email}`
          : `Guest · ${r.guest_email || ""}`,
        ticket_code: r.ticket_code,
        checked_in_at: r.checked_in_at,
        method: r.method,
      }));
    }
  } catch {
    // Falls through to notFound / empty state.
  }
  if (!event) notFound();

  return (
    <div>
      <p className="text-[13px]">
        <Link href="/admin/events" className="font-semibold text-green underline">
          ← All events
        </Link>
      </p>
      <h1 className="mt-2 font-display text-[26px]">Door check-in</h1>
      <p className="mt-1 text-[14px] text-muted">
        {event.title} · {formatEventDate(event.starts_at)} ·{" "}
        {formatEventTime(event.starts_at)}
        {event.venue ? ` · ${event.venue}` : ""}
      </p>
      <p className="mt-2 text-[14px]">
        Event check-in code for the door poster:{" "}
        <span className="rounded-[6px] border border-ink/25 bg-white px-2 py-0.5 font-mono text-[15px] font-bold">
          {event.checkin_code || "Not set"}
        </span>{" "}
        <span className="text-muted">
          (attendees enter it on the public check-in page)
        </span>
      </p>
      <div className="mt-6">
        <AdminCheckin eventId={event.id} initialAttendees={attendees} />
      </div>
    </div>
  );
}
