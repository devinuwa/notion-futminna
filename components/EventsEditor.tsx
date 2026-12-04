"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { EventRow } from "@/lib/types";
import { formatDateTimeLocal } from "@/lib/format";
import { photoUrl } from "@/lib/supabase/public";

const input =
  "w-full rounded-[8px] border border-ink/25 bg-white px-3 py-2 text-[14px]";
const label = "mb-1 block text-[13px] font-bold";

interface Draft {
  title: string;
  slug: string;
  description: string;
  starts_at: string;
  venue: string;
  capacity: string;
  status: string;
  flyer_path: string;
}

const emptyDraft: Draft = {
  title: "",
  slug: "",
  description: "",
  starts_at: "",
  venue: "Window on America, FUTMinna Main Library",
  capacity: "",
  status: "draft",
  flyer_path: "",
};

function toLocalInput(iso: string): string {
  // datetime-local wants YYYY-MM-DDTHH:mm in local time.
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EventsEditor({
  initial,
  regCounts,
  checkinCounts,
}: {
  initial: EventRow[];
  regCounts: Record<string, number>;
  checkinCounts: Record<string, number>;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFlyer = async (file: File) => {
    const fd = new FormData();
    fd.append("flyer", file);
    const res = await fetch("/api/admin/events/flyer", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Flyer upload failed");
    setDraft((d) => ({ ...d, flyer_path: data.path }));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/events", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          capacity: draft.capacity ? Number(draft.capacity) : null,
          flyer_path: draft.flyer_path || null,
          id: editingId || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Save failed");
      const saved = data.event as EventRow;
      setItems((prev) =>
        editingId ? prev.map((ev) => (ev.id === saved.id ? saved : ev)) : [saved, ...prev],
      );
      setDraft(emptyDraft);
      setEditingId(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this event and all its registrations?")) return;
    const res = await fetch(`/api/admin/events?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((ev) => ev.id !== id));
      router.refresh();
    } else {
      setError("Delete failed. Try again.");
    }
  };

  const startEdit = (ev: EventRow) => {
    setEditingId(ev.id);
    setDraft({
      title: ev.title,
      slug: ev.slug,
      description: ev.description || "",
      starts_at: toLocalInput(ev.starts_at),
      venue: ev.venue || "",
      capacity: ev.capacity ? String(ev.capacity) : "",
      status: ev.status,
      flyer_path: ev.flyer_path || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));

  return (
    <div>
      <form onSubmit={save} className="rounded-[10px] border border-ink/15 bg-white p-4">
        <h2 className="text-[16px] font-bold">{editingId ? "Edit event" : "New event"}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-title">Title</label>
            <input id="ev-title" className={input} required minLength={3} value={draft.title} onChange={set("title")} />
          </div>
          <div>
            <label className={label} htmlFor="ev-slug">Link slug (blank = from title)</label>
            <input id="ev-slug" className={input} value={draft.slug} onChange={set("slug")} placeholder="e.g. build-session-2" />
          </div>
          <div>
            <label className={label} htmlFor="ev-status">Status</label>
            <select id="ev-status" className={input} value={draft.status} onChange={set("status")}>
              <option value="draft">Draft (hidden)</option>
              <option value="published">Published (registration open)</option>
              <option value="past">Past</option>
            </select>
          </div>
          <div>
            <label className={label} htmlFor="ev-starts">Starts at</label>
            <input id="ev-starts" className={input} required type="datetime-local" value={draft.starts_at} onChange={set("starts_at")} />
          </div>
          <div>
            <label className={label} htmlFor="ev-capacity">Capacity (blank = no limit)</label>
            <input id="ev-capacity" className={input} type="number" min={1} value={draft.capacity} onChange={set("capacity")} />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-venue">Venue</label>
            <input id="ev-venue" className={input} value={draft.venue} onChange={set("venue")} />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-desc">Description</label>
            <textarea id="ev-desc" className={input} rows={3} value={draft.description} onChange={set("description")} />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor="ev-flyer">Flyer image</label>
            <input
              id="ev-flyer"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={input}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  try {
                    await uploadFlyer(f);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Flyer upload failed");
                  }
                }
              }}
            />
            {draft.flyer_path && (
              <p className="mt-1 font-mono text-[12px] text-muted">
                Flyer set: {draft.flyer_path}
              </p>
            )}
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-[14px] font-semibold text-[#9C1C1C]">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button type="submit" disabled={busy}
            className="rounded-[8px] border-2 border-ink bg-green px-4 py-2 text-[14px] font-bold text-white disabled:opacity-60">
            {busy ? "Saving…" : editingId ? "Save changes" : "Create event"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setDraft(emptyDraft); }}
              className="rounded-[8px] border border-ink/25 px-4 py-2 text-[14px] font-semibold">
              Cancel
            </button>
          )}
        </div>
        <p className="mt-3 text-[13px] text-muted">
          Publishing generates the public link <span className="font-mono">/e/your-slug</span> on
          this site, and every event gets a check-in code automatically.
        </p>
      </form>

      <div className="mt-6 space-y-3">
        {items.length === 0 && (
          <p className="rounded-[10px] border border-dashed border-ink/30 bg-white px-4 py-6 text-[14px] text-muted">
            No events yet. Create the first one above.
          </p>
        )}
        {items.map((ev) => (
          <article key={ev.id} className="rounded-[10px] border border-ink/15 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-green">
                  {ev.status} · {formatDateTimeLocal(ev.starts_at)}
                </p>
                <h3 className="mt-1 text-[16px] font-bold">{ev.title}</h3>
                <p className="mt-1 text-[13px] text-muted">
                  {regCounts[ev.id] ?? 0} registered · {checkinCounts[ev.id] ?? 0} checked in
                  {ev.capacity ? ` · capacity ${ev.capacity}` : ""} · check-in code{" "}
                  <span className="font-mono font-bold text-ink">{ev.checkin_code || "—"}</span>
                </p>
                {photoUrl(ev.flyer_path) && <span className="sr-only">Has a flyer</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/e/${ev.slug}`} className="rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold">
                  Public page
                </Link>
                <Link href={`/admin/events/${ev.id}/checkin`} className="rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold">
                  Check-in
                </Link>
                <button type="button" onClick={() => startEdit(ev)} className="rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold">
                  Edit
                </button>
                <button type="button" onClick={() => remove(ev.id)} className="rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold text-[#9C1C1C]">
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
