import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";

export const dynamic = "force-dynamic";

const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);
const MAX_BYTES = 5 * 1024 * 1024; // flyers get a little more room: 5MB

// POST /api/admin/events/flyer — admin-only flyer upload to the photos
// bucket under flyers/. Returns the storage path.
export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;

  const form = await req.formData().catch(() => null);
  const file = form?.get("flyer");
  if (!(file instanceof File)) return badRequest("No flyer received.");
  const ext = ALLOWED.get(file.type);
  if (!ext) return badRequest("Flyer must be a JPG, PNG or WebP image.");
  if (file.size > MAX_BYTES) return badRequest("Flyer is larger than 5MB.");

  const path = `flyers/${randomUUID()}.${ext}`;
  const supabase = createAdminClient();
  const { error } = await supabase.storage
    .from("photos")
    .upload(path, Buffer.from(await file.arrayBuffer()), {
      contentType: file.type,
      upsert: false,
    });
  if (error) return serverError("Upload failed. Please try again.");
  return NextResponse.json({ ok: true, path });
}
