import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";

export const dynamic = "force-dynamic";

// The registered members list for one event, for the admin panel:
// view, edit (guest details, check-in state), remove and export.

interface RegRow {
  id: string;
  guest_name: string | null;
  guest_email: string | null;
  ticket_code: string;
  checked_in_at: string | null;
  created_at: string;
  member_id: string | null;
  member: { full_name: string; email: string; member_code: string } | null;
}

function shape(r: RegRow) {
  return {
    id: r.id,
    name: r.member?.full_name || r.guest_name || "Guest",
    email: r.member?.email || r.guest_email || "",
    ticketCode: r.ticket_code,
    memberCode: r.member?.member_code || null,
    isMember: Boolean(r.member_id),
    checkedInAt: r.checked_in_at,
    registeredAt: r.created_at,
  };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const { id: eventId } = await params;
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("registrations")
    .select(
      "id, guest_name, guest_email, ticket_code, checked_in_at, created_at, member_id, member:members(full_name, email, member_code)",
    )
    .eq("event_id", eventId)
    .order("created_at", { ascending: true });
  if (error) return serverError();
  const rows = (data || []) as unknown as RegRow[];
  return NextResponse.json({ ok: true, registrations: rows.map(shape) });
}

const patchSchema = z.object({
  registrationId: z.string().uuid(),
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().max(200).optional(),
  checkedIn: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const { id: eventId } = await params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest("Invalid input.");
  const { registrationId, name, email, checkedIn } = parsed.data;
  const supabase = createAdminClient();

  const { data: reg } = await supabase
    .from("registrations")
    .select("id, member_id")
    .eq("id", registrationId)
    .eq("event_id", eventId)
    .maybeSingle();
  if (!reg) return badRequest("Registration not found.");

  const update: Record<string, unknown> = {};
  if (name !== undefined || email !== undefined) {
    if (reg.member_id) {
      return badRequest(
        "This is a registered member. Edit their details from the Members tab instead.",
      );
    }
    if (name !== undefined) update.guest_name = name;
    if (email !== undefined) update.guest_email = email;
  }
  if (checkedIn !== undefined) {
    update.checked_in_at = checkedIn ? new Date().toISOString() : null;
    update.method = checkedIn ? "manual" : null;
  }
  if (Object.keys(update).length === 0) return badRequest("Nothing to change.");

  const { error } = await supabase
    .from("registrations")
    .update(update)
    .eq("id", registrationId);
  if (error) return serverError();
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const { id: eventId } = await params;
  const registrationId = new URL(req.url).searchParams.get("registrationId");
  if (!registrationId) return badRequest("Missing registrationId");
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("registrations")
    .delete()
    .eq("id", registrationId)
    .eq("event_id", eventId);
  if (error) return serverError();
  return NextResponse.json({ ok: true });
}
