import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";
import { generateCheckinCode } from "@/lib/codes";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";

const schema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().max(90).optional().or(z.literal("")),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  starts_at: z.string().min(10, "Start date and time are required"),
  venue: z.string().trim().max(200).optional().or(z.literal("")),
  flyer_path: z.string().trim().max(300).nullable().optional(),
  capacity: z.coerce.number().int().positive().max(100000).nullable().optional(),
  status: z.enum(["draft", "published", "past"]),
  event_type: z.enum(["physical", "online"]).default("physical"),
  recording_url: z.string().trim().max(600).optional().or(z.literal("")),
  album_url: z.string().trim().max(600).optional().or(z.literal("")),
  gallery_paths: z.array(z.string().trim().max(300)).max(30).optional(),
});

async function uniqueSlug(
  supabase: ReturnType<typeof createAdminClient>,
  base: string,
  exceptId?: string,
): Promise<string> {
  let slug = base;
  let n = 1;
  for (;;) {
    const { data } = await supabase
      .from("events")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (!data || data.id === exceptId) return slug;
    n += 1;
    slug = `${base}-${n}`;
  }
}

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message || "Invalid input");
  const d = parsed.data;
  const supabase = createAdminClient();
  const slug = await uniqueSlug(supabase, slugify(d.slug || d.title));
  const { data, error } = await supabase
    .from("events")
    .insert({
      title: d.title,
      slug,
      description: d.description || null,
      starts_at: new Date(d.starts_at).toISOString(),
      venue: d.venue || null,
      flyer_path: d.flyer_path || null,
      capacity: d.capacity ?? null,
      status: d.status,
      event_type: d.event_type,
      recording_url: d.recording_url || null,
      album_url: d.album_url || null,
      gallery_paths: d.gallery_paths ?? [],
      checkin_code: generateCheckinCode(),
    })
    .select("*")
    .single();
  if (error || !data) return serverError();
  return NextResponse.json({ ok: true, event: data });
}

export async function PATCH(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !parsed.data.id)
    return badRequest(parsed.success ? "Missing id" : parsed.error.issues[0]?.message || "Invalid input");
  const d = parsed.data;
  const supabase = createAdminClient();
  const slug = await uniqueSlug(supabase, slugify(d.slug || d.title), d.id);
  const { data, error } = await supabase
    .from("events")
    .update({
      title: d.title,
      slug,
      description: d.description || null,
      starts_at: new Date(d.starts_at).toISOString(),
      venue: d.venue || null,
      flyer_path: d.flyer_path || null,
      capacity: d.capacity ?? null,
      status: d.status,
      event_type: d.event_type,
      recording_url: d.recording_url || null,
      album_url: d.album_url || null,
      gallery_paths: d.gallery_paths ?? [],
    })
    .eq("id", d.id)
    .select("*")
    .single();
  if (error || !data) return serverError();
  return NextResponse.json({ ok: true, event: data });
}

export async function DELETE(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return badRequest("Missing id");
  const supabase = createAdminClient();
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) return serverError();
  return NextResponse.json({ ok: true });
}
