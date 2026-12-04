import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

async function counts() {
  try {
    const supabase = createAdminClient();
    const [members, events, registrations, checkins, tasks] = await Promise.all([
      supabase.from("members").select("id", { count: "exact", head: true }),
      supabase.from("events").select("id", { count: "exact", head: true }),
      supabase.from("registrations").select("id", { count: "exact", head: true }),
      supabase
        .from("registrations")
        .select("id", { count: "exact", head: true })
        .not("checked_in_at", "is", null),
      supabase
        .from("admin_tasks")
        .select("id", { count: "exact", head: true })
        .neq("status", "done"),
    ]);
    return {
      members: members.count ?? 0,
      events: events.count ?? 0,
      registrations: registrations.count ?? 0,
      checkins: checkins.count ?? 0,
      openTasks: tasks.count ?? 0,
      dbOk: !members.error,
    };
  } catch {
    return { members: 0, events: 0, registrations: 0, checkins: 0, openTasks: 0, dbOk: false };
  }
}

export default async function AdminOverviewPage() {
  const c = await counts();
  const cards = [
    { label: "Members", value: c.members, href: "/admin/members" },
    { label: "Events", value: c.events, href: "/admin/events" },
    { label: "Registrations", value: c.registrations, href: "/admin/events" },
    { label: "Check-ins", value: c.checkins, href: "/admin/events" },
    { label: "Open tasks", value: c.openTasks, href: "/admin/tasks" },
  ];
  return (
    <div>
      <h1 className="font-display text-[26px]">Overview</h1>
      <p className="mt-1 text-[14px] text-muted">
        The community at a glance. Numbers come straight from the database.
      </p>
      {!c.dbOk && (
        <p role="alert" className="mt-4 rounded-[10px] border border-ink/20 bg-[#FDECEC] px-4 py-3 text-[14px]">
          The database did not answer just now, so the numbers below may be
          stale. Refresh in a moment.
        </p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-[10px] border border-ink/15 bg-white px-4 py-4 hover:border-ink/40"
          >
            <p className="font-display text-[30px] leading-none">{card.value}</p>
            <p className="mt-2 text-[13px] font-semibold text-muted">{card.label}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Link href="/admin/events" className="rounded-[10px] border border-ink/15 bg-white px-4 py-4 hover:border-ink/40">
          <p className="font-bold">Create an event</p>
          <p className="mt-1 text-[14px] text-muted">Publish it and share the registration link.</p>
        </Link>
        <Link href="/admin/email" className="rounded-[10px] border border-ink/15 bg-white px-4 py-4 hover:border-ink/40">
          <p className="font-bold">Email the members</p>
          <p className="mt-1 text-[14px] text-muted">Announcements, invites and winner notes from the templates.</p>
        </Link>
      </div>
    </div>
  );
}
