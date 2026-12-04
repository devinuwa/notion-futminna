import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";

export const dynamic = "force-dynamic";

const schema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(3).max(120),
  quiz_title: z.string().trim().min(3).max(160),
  points: z.coerce.number().int().min(0).max(100000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  photo: z.string().trim().max(300).nullable().optional(),
});

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message || "Invalid input");
  const { name, quiz_title, points, date, photo } = parsed.data;
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("quiz_winners")
    .insert({ name, quiz_title, points, date, photo: photo || null })
    .select("*")
    .single();
  if (error || !data) return serverError();
  return NextResponse.json({ ok: true, winner: data });
}

export async function PATCH(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !parsed.data.id)
    return badRequest(parsed.success ? "Missing id" : parsed.error.issues[0]?.message || "Invalid input");
  const { id, ...fields } = parsed.data;
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("quiz_winners")
    .update({ ...fields, photo: fields.photo || null })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) return serverError();
  return NextResponse.json({ ok: true, winner: data });
}

export async function DELETE(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id");
  const supabase = createAdminClient();
  const { error } = await supabase.from("quiz_winners").delete().eq("id", id);
  if (error) return serverError();
  return NextResponse.json({ ok: true });
}
