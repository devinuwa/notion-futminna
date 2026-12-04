import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminGuard, badRequest, serverError } from "@/lib/api";
import {
  TEMPLATE_IDS,
  defaultSubject,
  renderTemplate,
  type TemplateId,
} from "@/lib/email/templates";
import {
  BATCH_DELAY_MS,
  BATCH_SIZE,
  DAILY_CAP,
  emailConfigured,
  sendEmail,
  sleep,
} from "@/lib/email/send";
import { resolveAudience, sentTodayCount } from "@/lib/email/audience";

export const dynamic = "force-dynamic";
// Sending is sequential with delays; allow the route time to work.
export const maxDuration = 300;

const schema = z.object({
  template: z.enum(TEMPLATE_IDS),
  subject: z.string().trim().max(200).optional().or(z.literal("")),
  data: z.record(z.string(), z.unknown()).default({}),
  audience: z.string().trim().min(3).max(200),
  testEmail: z.string().trim().toLowerCase().optional().or(z.literal("")),
});

// POST /api/admin/email/send
// - testEmail set: sends one test to that address, no campaign recorded.
// - Otherwise: resolves the audience, enforces the 400/day cap (the rest
//   stays queued on the campaign record), sends in small batches with
//   delays, and records the campaign in email_campaigns.
// - If the Gmail App Password is not configured yet, nothing is sent and
//   the whole campaign is recorded as queued.
export async function POST(req: Request) {
  const guard = await adminGuard();
  if ("response" in guard) return guard.response;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message || "Invalid input");
  const { template, subject, data, audience, testEmail } = parsed.data;
  const tpl = template as TemplateId;
  const finalSubject = subject || defaultSubject(tpl, data);
  const configured = emailConfigured();

  if (testEmail) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testEmail)) {
      return badRequest("Enter a valid test email address.");
    }
    const { html, text } = await renderTemplate(tpl, data, testEmail);
    const result = await sendEmail({ to: testEmail, subject: `[TEST] ${finalSubject}`, html, text });
    if (!result.sent && result.reason === "not-configured") {
      return NextResponse.json({
        ok: true,
        test: true,
        sent: false,
        note: "Email sending is not configured yet (the Gmail App Password is missing), so the test was rendered but not sent.",
      });
    }
    if (!result.sent) return serverError(`Test send failed: ${result.error || "unknown error"}`);
    return NextResponse.json({ ok: true, test: true, sent: true });
  }

  const recipients = await resolveAudience(audience);
  if (recipients.length === 0) {
    return badRequest("That audience has no recipients.");
  }

  const alreadySentToday = await sentTodayCount();
  const allowance = Math.max(0, DAILY_CAP - alreadySentToday);
  const supabase = createAdminClient();

  const { data: campaign, error: campaignError } = await supabase
    .from("email_campaigns")
    .insert({
      template: tpl,
      subject: finalSubject,
      audience,
      status: "queued",
      sent_count: 0,
      queued_count: recipients.length,
    })
    .select("id")
    .single();
  if (campaignError || !campaign) return serverError("Could not record the campaign.");

  if (!configured) {
    return NextResponse.json({
      ok: true,
      campaignId: campaign.id,
      sent: 0,
      queued: recipients.length,
      note: "Email sending is not configured yet (the Gmail App Password is missing). The campaign is saved as queued and can be sent once it is added.",
    });
  }

  const toSend = recipients.slice(0, allowance);
  const queued = recipients.length - toSend.length;
  let sent = 0;
  for (let i = 0; i < toSend.length; i += BATCH_SIZE) {
    const batch = toSend.slice(i, i + BATCH_SIZE);
    for (const r of batch) {
      const personal = {
        ...data,
        firstName: r.name.split(" ")[0],
        fullName: r.name,
        department: r.department || (typeof data.department === "string" ? data.department : ""),
        level: r.level || (typeof data.level === "string" ? data.level : ""),
        memberCode: r.memberCode || (typeof data.memberCode === "string" ? data.memberCode : ""),
        ticketCode: r.ticketCode || (typeof data.ticketCode === "string" ? data.ticketCode : ""),
      };
      const { html, text } = await renderTemplate(tpl, personal, r.email);
      const result = await sendEmail({ to: r.email, subject: finalSubject, html, text });
      if (result.sent) sent += 1;
    }
    if (i + BATCH_SIZE < toSend.length) await sleep(BATCH_DELAY_MS);
  }

  const status = sent === 0 ? "queued" : queued > 0 || sent < toSend.length ? "partial" : "sent";
  await supabase
    .from("email_campaigns")
    .update({ status, sent_count: sent, queued_count: recipients.length - sent })
    .eq("id", campaign.id);

  return NextResponse.json({
    ok: true,
    campaignId: campaign.id,
    sent,
    queued: recipients.length - sent,
    total: recipients.length,
  });
}
