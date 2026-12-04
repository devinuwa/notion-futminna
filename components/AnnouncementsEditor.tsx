"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AnnouncementRow } from "@/lib/types";
import { formatDay } from "@/lib/format";

const input =
  "w-full rounded-[8px] border border-ink/25 bg-white px-3 py-2 text-[14px]";
const label = "mb-1 block text-[13px] font-bold";

type Draft = { title: string; body: string; kind: string; pinned: boolean };

const emptyDraft: Draft = { title: "", body: "", kind: "announcement", pinned: false };

export default function AnnouncementsEditor({
  initial,
}: {
  initial: AnnouncementRow[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, id: editingId || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Save failed");
      const saved = data.announcement as AnnouncementRow;
      setItems((prev) =>
        editingId
          ? prev.map((a) => (a.id === saved.id ? saved : a))
          : [saved, ...prev],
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
    if (!window.confirm("Delete this announcement?")) return;
    const res = await fetch(`/api/admin/announcements?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    } else {
      setError("Delete failed. Try again.");
    }
  };

  const startEdit = (a: AnnouncementRow) => {
    setEditingId(a.id);
    setDraft({ title: a.title, body: a.body, kind: a.kind, pinned: a.pinned });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <form onSubmit={save} className="rounded-[10px] border border-ink/15 bg-white p-4">
        <h2 className="text-[16px] font-bold">
          {editingId ? "Edit announcement" : "New announcement"}
        </h2>
        <div className="mt-3 grid gap-3">
          <div>
            <label className={label} htmlFor="ann-title">Title</label>
            <input id="ann-title" className={input} required minLength={3}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor="ann-body">Body</label>
            <textarea id="ann-body" className={input} required minLength={3} rows={3}
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className={label} htmlFor="ann-kind">Kind</label>
              <select id="ann-kind" className={input} value={draft.kind}
                onChange={(e) => setDraft({ ...draft, kind: e.target.value })}>
                <option value="announcement">Announcement</option>
                <option value="winner">Winner</option>
                <option value="info">Info</option>
              </select>
            </div>
            <label className="flex items-center gap-2 pb-2 text-[14px] font-semibold">
              <input type="checkbox" className="h-4 w-4" checked={draft.pinned}
                onChange={(e) => setDraft({ ...draft, pinned: e.target.checked })} />
              Pinned to the top
            </label>
            <div className="flex gap-2 pb-1">
              <button type="submit" disabled={busy}
                className="rounded-[8px] border-2 border-ink bg-green px-4 py-2 text-[14px] font-bold text-white disabled:opacity-60">
                {busy ? "Saving…" : editingId ? "Save changes" : "Publish"}
              </button>
              {editingId && (
                <button type="button"
                  onClick={() => { setEditingId(null); setDraft(emptyDraft); }}
                  className="rounded-[8px] border border-ink/25 px-4 py-2 text-[14px] font-semibold">
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-[14px] font-semibold text-[#9C1C1C]">{error}</p>}
      </form>

      <div className="mt-6 space-y-3">
        {items.length === 0 && (
          <p className="rounded-[10px] border border-dashed border-ink/30 bg-white px-4 py-6 text-[14px] text-muted">
            No announcements yet. Publish the first one above.
          </p>
        )}
        {items.map((a) => (
          <article key={a.id} className="rounded-[10px] border border-ink/15 bg-white p-4">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-green">
              {a.kind} · {formatDay(a.published_at)}{a.pinned ? " · Pinned" : ""}
            </p>
            <h3 className="mt-1 text-[16px] font-bold">{a.title}</h3>
            <p className="mt-1 text-[14px] leading-relaxed text-muted">{a.body}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => startEdit(a)}
                className="rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold">
                Edit
              </button>
              <button type="button" onClick={() => remove(a.id)}
                className="rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold text-[#9C1C1C]">
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
