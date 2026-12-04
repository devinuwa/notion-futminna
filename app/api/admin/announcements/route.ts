import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";

export const dynamic = "force-dynamic";

const schema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(160),
  body: z.string().trim().min(3).max(2000),
  kind: z.enum(["announcement", "winner", "info"]),
  pinned: z.boolean().default(false),
});

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message || "Invalid input");
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("announcements")
    .insert({
      title: parsed.data.title,
      body: parsed.data.body,
      kind: parsed.data.kind,
      pinned: parsed.data.pinned,
    })
    .select("*")
    .single();
  if (error || !data) return serverError();
  return NextResponse.json({ ok: true, announcement: data });
}

export async function PATCH(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !parsed.data.id)
    return badRequest(parsed.success ? "Missing id" : parsed.error.issues[0]?.message || "Invalid input");
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("announcements")
    .update({
      title: parsed.data.title,
      body: parsed.data.body,
      kind: parsed.data.kind,
      pinned: parsed.data.pinned,
    })
    .eq("id", parsed.data.id)
    .select("*")
    .single();
  if (error || !data) return serverError();
  return NextResponse.json({ ok: true, announcement: data });
}

export async function DELETE(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id");
  const supabase = createAdminClient();
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) return serverError();
  return NextResponse.json({ ok: true });
}
