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
const MAX_BYTES = 5 * 1024 * 1024;

// POST /api/admin/events/gallery: admin-only upload of one event
// gallery photo to the photos bucket under gallery/. Returns the path.
export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;

  const form = await req.formData().catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File)) return badRequest("No photo received.");
  const ext = ALLOWED.get(file.type);
  if (!ext) return badRequest("Photo must be a JPG, PNG or WebP image.");
  if (file.size > MAX_BYTES) return badRequest("Photo is larger than 5MB.");

  const path = `gallery/${randomUUID()}.${ext}`;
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
