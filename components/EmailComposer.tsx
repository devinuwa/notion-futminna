"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { EventRow } from "@/lib/types";
import { formatEventDate, formatEventTime } from "@/lib/format";

const input =
  "w-full rounded-[8px] border border-ink/25 bg-white px-3 py-2 text-[14px]";
const label = "mb-1 block text-[13px] font-bold";

const TEMPLATES = [
  { id: "announcement", label: "Announcement" },
  { id: "event-invite", label: "Event invite" },
  { id: "event-reminder", label: "Event reminder" },
  { id: "winners", label: "Winners / celebration" },
  { id: "welcome", label: "Welcome (new member)" },
] as const;

type TemplateId = (typeof TEMPLATES)[number]["id"];
const LEVELS = ["100", "200", "300", "400", "500", "600", "Graduate"];

export default function EmailComposer({
  events,
  departments,
}: {
  events: EventRow[];
  departments: string[];
}) {
  const router = useRouter();
  const [template, setTemplate] = useState<TemplateId>("announcement");
  const [subject, setSubject] = useState("");
  const [data, setData] = useState<Record<string, string>>({
    title: "",
    body: "",
    ctaLabel: "",
    ctaUrl: "",
    winnerName: "",
    quizTitle: "THE NOTION SHOWDOWN",
    points: "",
    eventId: "",
  });
  const [audienceKind, setAudienceKind] = useState("all");
  const [audienceValue, setAudienceValue] = useState("");
  const [testEmail, setTestEmail] = useState("");
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const audience = useMemo(() => {
    if (audienceKind === "all") return "all";
    return `${audienceKind}:${audienceValue}`;
  }, [audienceKind, audienceValue]);

  const buildData = (): Record<string, unknown> => {
    const out: Record<string, unknown> = { ...data };
    if (template === "event-invite" || template === "event-reminder") {
      const ev = events.find((e) => e.id === data.eventId);
      if (ev) {
        out.eventTitle = ev.title;
        out.description = ev.description || "";
        out.whenText = `${formatEventDate(ev.starts_at)} · ${formatEventTime(ev.starts_at)}`;
        out.venue = ev.venue || "";
        out.slug = ev.slug;
      }
    }
    if (template === "winners") out.points = Number(data.points) || 0;
    return out;
  };

  const call = async (path: string, payload: unknown) => {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Request failed");
    return json;
  };

  const doPreview = async () => {
    setBusy("preview");
    setError(null);
    try {
      const json = await call("/api/admin/email/preview", {
        template,
        data: buildData(),
      });
      setPreviewHtml(json.html);
      if (!subject && json.subject) setSubject(json.subject);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Preview failed");
    } finally {
      setBusy(null);
    }
  };

  const doTest = async () => {
    setBusy("test");
    setError(null);
    setResult(null);
    try {
      const json = await call("/api/admin/email/send", {
        template,
        subject,
        data: buildData(),
        audience,
        testEmail,
      });
      setResult(
        json.sent
          ? `Test email sent to ${testEmail}.`
          : json.note || "Test rendered but not sent.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Test send failed");
    } finally {
      setBusy(null);
    }
  };

  const doSend = async () => {
    if (!window.confirm(`Send this campaign to: ${audience}?`)) return;
    setBusy("send");
    setError(null);
    setResult(null);
    try {
      const json = await call("/api/admin/email/send", {
        template,
        subject,
        data: buildData(),
        audience,
      });
      setResult(
        json.note ||
          `Campaign recorded: ${json.sent} sent, ${json.queued} queued (of ${json.total}).`,
      );
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Send failed");
    } finally {
      setBusy(null);
    }
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setData((d) => ({ ...d, [k]: e.target.value }));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="rounded-[10px] border border-ink/15 bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="em-template">Template</label>
            <select id="em-template" className={input} value={template}
              onChange={(e) => setTemplate(e.target.value as TemplateId)}>
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="em-subject">Subject (blank = template default)</label>
            <input id="em-subject" className={input} value={subject}
              onChange={(e) => setSubject(e.target.value)} placeholder="Filled in by Preview" />
          </div>

          {template === "announcement" && (
            <>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="em-title">Title</label>
                <input id="em-title" className={input} value={data.title} onChange={set("title")} />
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="em-body">Body</label>
                <textarea id="em-body" className={input} rows={5} value={data.body} onChange={set("body")} />
              </div>
              <div>
                <label className={label} htmlFor="em-cta-label">Button label (optional)</label>
                <input id="em-cta-label" className={input} value={data.ctaLabel} onChange={set("ctaLabel")} />
              </div>
              <div>
                <label className={label} htmlFor="em-cta-url">Button link (optional)</label>
                <input id="em-cta-url" className={input} value={data.ctaUrl} onChange={set("ctaUrl")} placeholder="/#events or https://…" />
              </div>
            </>
          )}

          {(template === "event-invite" || template === "event-reminder") && (
            <div className="sm:col-span-2">
              <label className={label} htmlFor="em-event">Event</label>
              <select id="em-event" className={input} value={data.eventId} onChange={set("eventId")}>
                <option value="">Choose an event…</option>
                {events.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title} ({e.status})
                  </option>
                ))}
              </select>
              {template === "event-reminder" && (
                <p className="mt-2 text-[13px] text-muted">
                  Send this to the event&apos;s own audience — each person gets
                  their own ticket code in the email.
                </p>
              )}
            </div>
          )}

          {template === "winners" && (
            <>
              <div>
                <label className={label} htmlFor="em-winner">Winner name</label>
                <input id="em-winner" className={input} value={data.winnerName} onChange={set("winnerName")} />
              </div>
              <div>
                <label className={label} htmlFor="em-quiz">Quiz</label>
                <input id="em-quiz" className={input} value={data.quizTitle} onChange={set("quizTitle")} />
              </div>
              <div>
                <label className={label} htmlFor="em-points">Points</label>
                <input id="em-points" className={input} type="number" min={0} value={data.points} onChange={set("points")} />
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="em-wbody">Extra message (optional)</label>
                <textarea id="em-wbody" className={input} rows={3} value={data.body} onChange={set("body")} />
              </div>
            </>
          )}

          {template === "welcome" && (
            <p className="text-[14px] leading-relaxed text-muted sm:col-span-2">
              The welcome email personalises itself: each member gets their own
              first name and member ID from their record. It is also queued
              automatically whenever someone joins.
            </p>
          )}

          <div>
            <label className={label} htmlFor="em-audience">Audience</label>
            <select id="em-audience" className={input} value={audienceKind}
              onChange={(e) => { setAudienceKind(e.target.value); setAudienceValue(""); }}>
              <option value="all">All members</option>
              <option value="event">People registered for an event</option>
              <option value="department">One department</option>
              <option value="level">One level</option>
            </select>
          </div>
          <div>
            {audienceKind === "event" && (
              <>
                <label className={label} htmlFor="em-aud-event">Event</label>
                <select id="em-aud-event" className={input} value={audienceValue}
                  onChange={(e) => setAudienceValue(e.target.value)}>
                  <option value="">Choose…</option>
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>{e.title}</option>
                  ))}
                </select>
              </>
            )}
            {audienceKind === "department" && (
              <>
                <label className={label} htmlFor="em-aud-dept">Department</label>
                <select id="em-aud-dept" className={input} value={audienceValue}
                  onChange={(e) => setAudienceValue(e.target.value)}>
                  <option value="">Choose…</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </>
            )}
            {audienceKind === "level" && (
              <>
                <label className={label} htmlFor="em-aud-level">Level</label>
                <select id="em-aud-level" className={input} value={audienceValue}
                  onChange={(e) => setAudienceValue(e.target.value)}>
                  <option value="">Choose…</option>
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>

        {error && <p role="alert" className="mt-4 text-[14px] font-semibold text-[#9C1C1C]">{error}</p>}
        {result && <p role="status" className="mt-4 rounded-[8px] bg-green-soft px-3 py-2 text-[14px]">{result}</p>}

        <div className="mt-5 flex flex-wrap items-end gap-3">
          <button type="button" onClick={doPreview} disabled={busy !== null}
            className="rounded-[8px] border-2 border-ink bg-ink px-4 py-2 text-[14px] font-bold text-white disabled:opacity-60">
            {busy === "preview" ? "Rendering…" : "Preview"}
          </button>
          <div className="flex items-end gap-2">
            <div>
              <label className={label} htmlFor="em-test">Test email</label>
              <input id="em-test" className={input} type="email" value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <button type="button" onClick={doTest} disabled={busy !== null || !testEmail}
              className="rounded-[8px] border border-ink/25 px-4 py-2 text-[14px] font-semibold disabled:opacity-60">
              {busy === "test" ? "Sending…" : "Send test"}
            </button>
          </div>
          <button type="button" onClick={doSend} disabled={busy !== null || (audienceKind !== "all" && !audienceValue)}
            className="rounded-[8px] border-2 border-ink bg-green px-4 py-2 text-[14px] font-bold text-white disabled:opacity-60">
            {busy === "send" ? "Working…" : "Send campaign"}
          </button>
        </div>
      </div>

      <div className="rounded-[10px] border border-ink/15 bg-white p-4">
        <h2 className="text-[15px] font-bold">Preview</h2>
        {previewHtml ? (
          <iframe
            title="Email preview"
            srcDoc={previewHtml}
            className="mt-3 h-[560px] w-full rounded-[8px] border border-ink/15"
          />
        ) : (
          <p className="mt-3 text-[14px] text-muted">
            Fill the form and press Preview to see the email exactly as members
            will receive it.
          </p>
        )}
      </div>
    </div>
  );
}
