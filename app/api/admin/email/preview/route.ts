import { NextResponse } from "next/server";
import { z } from "zod";
import { adminGuard, badRequest } from "@/lib/api";
import {
  TEMPLATE_IDS,
  defaultSubject,
  renderTemplate,
  type TemplateId,
} from "@/lib/email/templates";

export const dynamic = "force-dynamic";

const schema = z.object({
  template: z.enum(TEMPLATE_IDS),
  data: z.record(z.string(), z.unknown()).default({}),
});

// POST /api/admin/email/preview — renders the chosen template with sample
// data so the admin sees exactly what members will receive.
export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest("Invalid input");
  const { template, data } = parsed.data;
  const { html, text } = await renderTemplate(
    template as TemplateId,
    data,
    "preview@example.com",
  );
  return NextResponse.json({
    ok: true,
    html,
    text,
    subject: defaultSubject(template as TemplateId, data),
  });
}
