import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { badRequest, serverError } from "@/lib/api";
import {
  checkinReasonMessage,
  checkinWindowState,
  decideCheckin,
} from "@/lib/checkin";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { formatEventTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const schema = z.object({
  // The attendee's member ID (NFM-26-0001), member email, or ticket code.
  code: z.string().trim().min(3).max(120),
  // The event's check-in code, shown on the door poster.
  checkin_code: z.string().trim().min(4).max(12),
  method: z.enum(["qr", "code"]).optional(),
});

// POST /api/events/[slug]/check-in — public self check-in.
// Window rule (see lib/checkin.ts): opens 2h before the event starts,
// closes 4h after it starts. Double check-ins are refused with a friendly
// message; the unique ticket/member identity per event prevents duplicates.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest("Enter your code and the event check-in code.");
  const { code, checkin_code, method } = parsed.data;

  const ip = clientIp(req);
  if (!rateLimit(`checkin:${slug}:${ip}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a bit and try again." },
      { status: 429 },
    );
  }

  const supabase = createAdminClient();
  const { data: event } = await supabase
    .from("events")
    .select("id, title, starts_at, checkin_code, status")
    .eq("slug", slug)
    .maybeSingle();
  if (!event || event.status === "draft") {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
  if (
    !event.checkin_code ||
    event.checkin_code.toUpperCase() !== checkin_code.toUpperCase()
  ) {
    return badRequest("That event check-in code is not right. Check the poster at the door.");
  }
  const windowState = checkinWindowState(event.starts_at);
  if (windowState !== "open") {
    return badRequest(checkinReasonMessage(windowState));
  }

  // Find the registration: by ticket code, or by member code / email.
  let registration: {
    id: string;
    checked_in_at: string | null;
    displayName: string;
  } | null = null;

  const { data: byTicket } = await supabase
    .from("registrations")
    .select("id, checked_in_at, guest_name, member:members(full_name)")
    .eq("event_id", event.id)
    .eq("ticket_code", code.toUpperCase())
    .maybeSingle();
  if (byTicket) {
    const member = (byTicket as unknown as { member: { full_name: string } | null }).member;
    registration = {
      id: byTicket.id,
      checked_in_at: byTicket.checked_in_at,
      displayName: member?.full_name || byTicket.guest_name || "Guest",
    };
  } else {
    const isEmail = code.includes("@");
    const memberQuery = supabase.from("members").select("id, full_name");
    const { data: member } = await (isEmail
      ? memberQuery.eq("email", code.toLowerCase())
      : memberQuery.eq("member_code", code.toUpperCase())
    ).maybeSingle();
    if (member) {
      const { data: reg } = await supabase
        .from("registrations")
        .select("id, checked_in_at")
        .eq("event_id", event.id)
        .eq("member_id", member.id)
        .maybeSingle();
      if (reg) {
        registration = {
          id: reg.id,
          checked_in_at: reg.checked_in_at,
          displayName: member.full_name,
        };
      }
    }
  }

  if (!registration) {
    return badRequest(
      "We could not find a registration for that code at this event. Register first, or ask an admin at the door.",
    );
  }

  const decision = decideCheckin({
    registration: { checked_in_at: registration.checked_in_at },
    eventStartsAt: event.starts_at,
  });
  if (!decision.ok) {
    if (decision.reason === "already") {
      return NextResponse.json({
        ok: true,
        alreadyCheckedIn: true,
        name: registration.displayName,
        message: `You are already checked in${registration.checked_in_at ? ` (since ${formatEventTime(registration.checked_in_at)})` : ""}. Enjoy the event!`,
      });
    }
    return badRequest(checkinReasonMessage(decision.reason));
  }

  const { error } = await supabase
    .from("registrations")
    .update({
      checked_in_at: new Date().toISOString(),
      checked_in_by: "self",
      method: method || "code",
    })
    .eq("id", registration.id)
    .is("checked_in_at", null);
  if (error) return serverError("Check-in failed. Please try again.");

  return NextResponse.json({
    ok: true,
    name: registration.displayName,
    message: `Checked in — welcome to ${event.title}, ${registration.displayName.split(" ")[0]}!`,
  });
}
