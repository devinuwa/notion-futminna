import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { generateTicketCode } from "@/lib/codes";
import { isMemberCode } from "@/lib/member-code";
import type { RegistrationRow } from "@/lib/types";

export const dynamic = "force-dynamic";

const schema = z.object({
  member_ref: z.string().trim().max(160).optional().or(z.literal("")),
  guest_name: z.string().trim().max(120).optional().or(z.literal("")),
  guest_email: z.string().trim().toLowerCase().max(160).optional().or(z.literal("")),
  website: z.string().max(500).optional().or(z.literal("")), // honeypot
});

// POST /api/events/[slug]/register
// Members register with their member ID (NFM-26-0001) or member email.
// Guests register with name + email and are prompted to join afterwards.
// Registering twice returns the existing ticket instead of a duplicate.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  if (!rateLimit(`event-register:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again in a while." },
      { status: 429 },
    );
  }
  const { slug } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form." }, { status: 400 });
  }
  const data = parsed.data;
  if (data.website) return NextResponse.json({ ok: true }); // honeypot

  const supabase = createAdminClient();
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .single();
  if (eventError || !event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
  if (event.status !== "published") {
    return NextResponse.json(
      { error: "Registration is not open for this event." },
      { status: 400 },
    );
  }

  // Capacity check
  if (event.capacity) {
    const { count } = await supabase
      .from("registrations")
      .select("id", { count: "exact", head: true })
      .eq("event_id", event.id);
    if ((count ?? 0) >= event.capacity) {
      return NextResponse.json(
        { error: "This event is fully booked." },
        { status: 409 },
      );
    }
  }

  let memberId: string | null = null;
  let memberName: string | null = null;
  let guestName: string | null = null;
  let guestEmail: string | null = null;

  if (data.member_ref) {
    const ref = data.member_ref.trim();
    const query = isMemberCode(ref)
      ? supabase.from("members").select("id, full_name").eq("member_code", ref.toUpperCase())
      : supabase.from("members").select("id, full_name").eq("email", ref.toLowerCase());
    const { data: member } = await query.maybeSingle();
    if (!member) {
      return NextResponse.json(
        {
          error:
            "We could not find a member with that ID or email. Check it, or register as a guest below.",
        },
        { status: 404 },
      );
    }
    memberId = member.id;
    memberName = member.full_name;
  } else if (data.guest_name && data.guest_email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.guest_email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }
    guestName = data.guest_name;
    guestEmail = data.guest_email;
  } else {
    return NextResponse.json(
      { error: "Enter your member ID or email, or register as a guest." },
      { status: 400 },
    );
  }

  // Already registered? Return the existing ticket.
  const existingQuery = memberId
    ? supabase
        .from("registrations")
        .select("*")
        .eq("event_id", event.id)
        .eq("member_id", memberId)
    : supabase
        .from("registrations")
        .select("*")
        .eq("event_id", event.id)
        .eq("guest_email", guestEmail!);
  const { data: existing } = await existingQuery.maybeSingle();
  if (existing) {
    return NextResponse.json({
      ok: true,
      already: true,
      ticket: existing as RegistrationRow,
      name: memberName || guestName,
    });
  }

  // Insert with a fresh ticket code; retry once or twice on the (very
  // unlikely) unique-collision.
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: ticket, error } = await supabase
      .from("registrations")
      .insert({
        event_id: event.id,
        member_id: memberId,
        guest_name: guestName,
        guest_email: guestEmail,
        ticket_code: generateTicketCode(),
      })
      .select("*")
      .single();
    if (!error && ticket) {
      return NextResponse.json({
        ok: true,
        already: false,
        ticket: ticket as RegistrationRow,
        name: memberName || guestName,
        isGuest: !memberId,
      });
    }
    lastError = error;
    if (error?.code !== "23505") break;
  }
  console.error("registration insert failed", lastError);
  return NextResponse.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 },
  );
}
