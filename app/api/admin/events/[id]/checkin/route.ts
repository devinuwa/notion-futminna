import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";
import { decideCheckin } from "@/lib/checkin";

export const dynamic = "force-dynamic";

const schema = z.object({
  registrationId: z.string().uuid().optional(),
  // A ticket code, member code or member email typed/scanned by the admin.
  code: z.string().trim().min(3).max(120).optional(),
  method: z.enum(["qr", "code", "manual"]).default("manual"),
});

// POST /api/admin/events/[id]/checkin — admin check-in. Admins may check
// people in at any time (no window restriction: doors open early, people
// arrive late). Double check-ins are refused with the original time.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const { id: eventId } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || (!parsed.data.registrationId && !parsed.data.code)) {
    return badRequest("Give a registration or a code.");
  }
  const { registrationId, code, method } = parsed.data;
  const supabase = createAdminClient();

  const { data: event } = await supabase
    .from("events")
    .select("id, starts_at")
    .eq("id", eventId)
    .maybeSingle();
  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  let registration: {
    id: string;
    checked_in_at: string | null;
    displayName: string;
  } | null = null;

  if (registrationId) {
    const { data } = await supabase
      .from("registrations")
      .select("id, checked_in_at, guest_name, member:members(full_name)")
      .eq("id", registrationId)
      .eq("event_id", eventId)
      .maybeSingle();
    if (data) {
      const member = (data as unknown as { member: { full_name: string } | null }).member;
      registration = {
        id: data.id,
        checked_in_at: data.checked_in_at,
        displayName: member?.full_name || data.guest_name || "Guest",
      };
    }
  } else if (code) {
    const { data: byTicket } = await supabase
      .from("registrations")
      .select("id, checked_in_at, guest_name, member:members(full_name)")
      .eq("event_id", eventId)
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
      const mq = supabase.from("members").select("id, full_name");
      const { data: member } = await (isEmail
        ? mq.eq("email", code.toLowerCase())
        : mq.eq("member_code", code.toUpperCase())
      ).maybeSingle();
      if (member) {
        const { data: reg } = await supabase
          .from("registrations")
          .select("id, checked_in_at")
          .eq("event_id", eventId)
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
  }

  if (!registration) {
    return badRequest("No matching registration for this event.");
  }
  const decision = decideCheckin({
    registration: { checked_in_at: registration.checked_in_at },
    eventStartsAt: event.starts_at,
    byAdmin: true,
  });
  if (!decision.ok) {
    return NextResponse.json({
      ok: true,
      alreadyCheckedIn: true,
      name: registration.displayName,
      checkedInAt: registration.checked_in_at,
      message: `${registration.displayName} is already checked in.`,
    });
  }

  const { error } = await supabase
    .from("registrations")
    .update({
      checked_in_at: new Date().toISOString(),
      checked_in_by: guard.email,
      method,
    })
    .eq("id", registration.id)
    .is("checked_in_at", null);
  if (error) return serverError("Check-in failed.");

  return NextResponse.json({
    ok: true,
    name: registration.displayName,
    message: `${registration.displayName} checked in.`,
  });
}
