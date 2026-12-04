"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { QuizWinnerRow } from "@/lib/types";
import { formatDay } from "@/lib/format";

const input =
  "w-full rounded-[8px] border border-ink/25 bg-white px-3 py-2 text-[14px]";
const label = "mb-1 block text-[13px] font-bold";

type Draft = { name: string; quiz_title: string; points: string; date: string };

const emptyDraft: Draft = {
  name: "",
  quiz_title: "THE NOTION SHOWDOWN",
  points: "",
  date: new Date().toISOString().slice(0, 10),
};

export default function WinnersEditor({ initial }: { initial: QuizWinnerRow[] }) {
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
      const res = await fetch("/api/admin/winners", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          points: Number(draft.points),
          id: editingId || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Save failed");
      const saved = data.winner as QuizWinnerRow;
      setItems((prev) =>
        editingId ? prev.map((w) => (w.id === saved.id ? saved : w)) : [saved, ...prev],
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
    if (!window.confirm("Delete this winner record?")) return;
    const res = await fetch(`/api/admin/winners?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((w) => w.id !== id));
      router.refresh();
    } else {
      setError("Delete failed. Try again.");
    }
  };

  const startEdit = (w: QuizWinnerRow) => {
    setEditingId(w.id);
    setDraft({
      name: w.name,
      quiz_title: w.quiz_title,
      points: String(w.points),
      date: w.date,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <form onSubmit={save} className="rounded-[10px] border border-ink/15 bg-white p-4">
        <h2 className="text-[16px] font-bold">{editingId ? "Edit winner" : "Add a winner"}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="win-name">Winner name</label>
            <input id="win-name" className={input} required minLength={3}
              value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor="win-quiz">Quiz</label>
            <input id="win-quiz" className={input} required minLength={3}
              value={draft.quiz_title} onChange={(e) => setDraft({ ...draft, quiz_title: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor="win-points">Points</label>
            <input id="win-points" className={input} required type="number" min={0}
              value={draft.points} onChange={(e) => setDraft({ ...draft, points: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor="win-date">Date</label>
            <input id="win-date" className={input} required type="date"
              value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-[14px] font-semibold text-[#9C1C1C]">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button type="submit" disabled={busy}
            className="rounded-[8px] border-2 border-ink bg-green px-4 py-2 text-[14px] font-bold text-white disabled:opacity-60">
            {busy ? "Saving…" : editingId ? "Save changes" : "Add winner"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setDraft(emptyDraft); }}
              className="rounded-[8px] border border-ink/25 px-4 py-2 text-[14px] font-semibold">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-6 space-y-3">
        {items.length === 0 && (
          <p className="rounded-[10px] border border-dashed border-ink/30 bg-white px-4 py-6 text-[14px] text-muted">
            No winners recorded yet.
          </p>
        )}
        {items.map((w) => (
          <article key={w.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-ink/15 bg-white p-4">
            <div>
              <h3 className="text-[16px] font-bold">{w.name}</h3>
              <p className="mt-1 text-[14px] text-muted">
                {w.quiz_title} · <b className="text-ink">{w.points} points</b> · {formatDay(w.date)}
              </p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => startEdit(w)}
                className="rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold">Edit</button>
              <button type="button" onClick={() => remove(w.id)}
                className="rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold text-[#9C1C1C]">Delete</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
