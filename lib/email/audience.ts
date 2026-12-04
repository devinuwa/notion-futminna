import { createAdminClient } from "@/lib/supabase/admin";

// Audience strings look like:
//   all
//   event:<eventId>
//   department:<department name>
//   level:<level>
// Resolves to a de-duplicated list of recipient emails, minus anyone who
// unsubscribed.

export interface AudienceRecipient {
  email: string;
  name: string;
  memberCode?: string;
  ticketCode?: string;
  department?: string;
  level?: string;
}

export async function resolveAudience(
  audience: string,
): Promise<AudienceRecipient[]> {
  const supabase = createAdminClient();
  const [kind, value] = audience.split(/:(.+)/).filter(Boolean);
  const out = new Map<string, AudienceRecipient>();

  const add = (r: AudienceRecipient) => {
    const key = r.email.toLowerCase();
    if (key && !out.has(key)) out.set(key, { ...r, email: key });
  };

  if (kind === "all" || kind === "department" || kind === "level") {
    let query = supabase
      .from("members")
      .select("full_name, email, member_code, department, level");
    if (kind === "department") query = query.eq("department", value);
    if (kind === "level") query = query.eq("level", value);
    const { data } = await query;
    for (const m of data || []) {
      add({
        email: m.email,
        name: m.full_name,
        memberCode: m.member_code || undefined,
        department: m.department || undefined,
        level: m.level || undefined,
      });
    }
  } else if (kind === "event") {
    const { data } = await supabase
      .from("registrations")
      .select(
        "guest_name, guest_email, ticket_code, member:members(full_name, email, member_code, department, level)",
      )
      .eq("event_id", value);
    for (const r of (data || []) as unknown as Array<{
      guest_name: string | null;
      guest_email: string | null;
      ticket_code: string;
      member: {
        full_name: string;
        email: string;
        member_code: string | null;
        department: string | null;
        level: string | null;
      } | null;
    }>) {
      if (r.member) {
        add({
          email: r.member.email,
          name: r.member.full_name,
          memberCode: r.member.member_code || undefined,
          ticketCode: r.ticket_code,
          department: r.member.department || undefined,
          level: r.member.level || undefined,
        });
      } else if (r.guest_email) {
        add({
          email: r.guest_email,
          name: r.guest_name || "Guest",
          ticketCode: r.ticket_code,
        });
      }
    }
  }

  // Remove unsubscribed addresses.
  const { data: unsubs } = await supabase
    .from("email_unsubscribes")
    .select("email");
  const blocked = new Set((unsubs || []).map((u) => u.email.toLowerCase()));
  return [...out.values()].filter((r) => !blocked.has(r.email));
}

export async function sentTodayCount(): Promise<number> {
  const supabase = createAdminClient();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const { data } = await supabase
    .from("email_campaigns")
    .select("sent_count")
    .gte("created_at", start.toISOString());
  return (data || []).reduce((sum, c) => sum + (c.sent_count || 0), 0);
}
