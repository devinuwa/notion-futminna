import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";
import { adminEmails } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

// Admin tasks (M7). All reads/writes go through these routes after the
// allowlist check; RLS also limits direct reads to the three admins.

export async function GET() {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("admin_tasks")
    .select("*")
    .order("status", { ascending: true })
    .order("due_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) return serverError("Could not load tasks.");
  return NextResponse.json({ ok: true, tasks: data || [] });
}

const createSchema = z.object({
  title: z.string().trim().min(2).max(160),
  details: z.string().trim().max(2000).optional().or(z.literal("")),
  assigned_to: z.string().trim().toLowerCase().email(),
  due_at: z.string().trim().optional().or(z.literal("")),
});

export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message || "Invalid input");
  const { title, details, assigned_to, due_at } = parsed.data;
  if (!adminEmails().includes(assigned_to)) {
    return badRequest("Tasks can only be assigned to an admin on the allowlist.");
  }
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("admin_tasks")
    .insert({
      title,
      details: details || null,
      assigned_to,
      assigned_by: guard.email,
      due_at: due_at ? new Date(due_at).toISOString() : null,
    })
    .select("*")
    .single();
  if (error || !data) return serverError("Could not create the task.");
  return NextResponse.json({ ok: true, task: data });
}

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["todo", "doing", "done"]).optional(),
  title: z.string().trim().min(2).max(160).optional(),
  details: z.string().trim().max(2000).nullable().optional(),
  assigned_to: z.string().trim().toLowerCase().email().optional(),
  due_at: z.string().nullable().optional(),
});

export async function PATCH(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest("Invalid input");
  const { id, ...fields } = parsed.data;
  if (fields.assigned_to && !adminEmails().includes(fields.assigned_to)) {
    return badRequest("Tasks can only be assigned to an admin on the allowlist.");
  }
  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
  for (const [k, v] of Object.entries(fields)) {
    if (v !== undefined) updates[k] = k === "due_at" && v ? new Date(v as string).toISOString() : v;
  }
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("admin_tasks")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) return serverError("Could not update the task.");
  return NextResponse.json({ ok: true, task: data });
}

const deleteSchema = z.object({ id: z.string().uuid() });

export async function DELETE(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = deleteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest("Invalid input");
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("admin_tasks")
    .delete()
    .eq("id", parsed.data.id);
  if (error) return serverError("Could not delete the task.");
  return NextResponse.json({ ok: true });
}
