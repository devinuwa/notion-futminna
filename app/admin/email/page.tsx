import EmailComposer from "@/components/EmailComposer";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailConfigured } from "@/lib/email/send";
import { formatDateTimeLocal } from "@/lib/format";
import type { EmailCampaignRow, EventRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminEmailPage() {
  let events: EventRow[] = [];
  let departments: string[] = [];
  let campaigns: EmailCampaignRow[] = [];
  try {
    const supabase = createAdminClient();
    const [ev, mem, camp] = await Promise.all([
      supabase.from("events").select("*").order("starts_at", { ascending: false }),
      supabase.from("members").select("department"),
      supabase
        .from("email_campaigns")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20),
    ]);
    events = (ev.data || []) as EventRow[];
    campaigns = (camp.data || []) as EmailCampaignRow[];
    departments = [
      ...new Set((mem.data || []).map((m) => m.department).filter(Boolean)),
    ] as string[];
  } catch {
    // Empty states below.
  }
  const configured = emailConfigured();

  return (
    <div>
      <h1 className="font-display text-[26px]">Email</h1>
      <p className="mt-1 max-w-[640px] text-[14px] leading-relaxed text-muted">
        Send branded email from the five templates. The daily cap is 400
        recipients — anything beyond that stays queued for the next day.
      </p>
      {!configured && (
        <p role="alert" className="mt-4 rounded-[10px] border border-ink/20 bg-[#FFF7E0] px-4 py-3 text-[14px] leading-relaxed">
          <b>Live sending is not switched on yet.</b> The Gmail App Password
          has not been added, so campaigns are saved as <b>queued</b> instead
          of sending. Previews and test renders still work.
        </p>
      )}
      <div className="mt-6">
        <EmailComposer events={events} departments={departments} />
      </div>

      <h2 className="mt-10 text-[18px] font-bold">Recent campaigns</h2>
      {campaigns.length === 0 ? (
        <p className="mt-3 rounded-[10px] border border-dashed border-ink/30 bg-white px-4 py-6 text-[14px] text-muted">
          No campaigns yet.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-[10px] border border-ink/15 bg-white">
          <table className="w-full min-w-[640px] text-left text-[14px]">
            <thead>
              <tr className="border-b border-ink/15 bg-paper text-[12px] uppercase tracking-wide text-muted">
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Template</th>
                <th className="px-4 py-3">Audience</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Sent / Queued</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} className="border-b border-ink/8 last:border-0">
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateTimeLocal(c.created_at)}</td>
                  <td className="px-4 py-3 font-semibold">{c.subject}</td>
                  <td className="px-4 py-3">{c.template}</td>
                  <td className="px-4 py-3">{c.audience}</td>
                  <td className="px-4 py-3 capitalize">{c.status}</td>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {c.sent_count} / {c.queued_count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
