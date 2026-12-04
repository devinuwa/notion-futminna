"use client";

import { useState } from "react";

const input =
  "w-full rounded-[10px] border-2 border-ink/25 bg-white px-4 py-3 text-[16px] focus:border-green";

export default function CheckinForm({ slug }: { slug: string }) {
  const [code, setCode] = useState("");
  const [checkinCode, setCheckinCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/events/${slug}/check-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, checkin_code: checkinCode, method: "code" }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Check-in failed.");
      setDone(json.message || "Checked in.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check-in failed.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-[12px] border-2 border-ink bg-green-soft p-6 text-center shadow-[6px_6px_0_#111111]">
        <p className="font-display text-[22px]">You are in</p>
        <p role="status" className="mt-2 text-[16px] leading-relaxed">{done}</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-[12px] border-2 border-ink bg-white p-5 shadow-[6px_6px_0_#111111]"
    >
      <div className="grid gap-4">
        <div>
          <label className="mb-1 block text-[14px] font-bold" htmlFor="ci-code">
            Member ID, email, or ticket code
          </label>
          <input
            id="ci-code"
            className={input}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="NFM-26-0001"
            autoComplete="off"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-[14px] font-bold" htmlFor="ci-event-code">
            Event check-in code (on the door poster)
          </label>
          <input
            id="ci-event-code"
            className={`${input} font-mono uppercase`}
            value={checkinCode}
            onChange={(e) => setCheckinCode(e.target.value)}
            placeholder="K7M2"
            autoComplete="off"
            required
          />
        </div>
        {error && (
          <p role="alert" className="text-[14px] font-semibold text-[#9C1C1C]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="rounded-[10px] border-2 border-ink bg-green px-5 py-3 text-[16px] font-bold text-white disabled:opacity-60"
        >
          {busy ? "Checking in…" : "Check me in"}
        </button>
      </div>
    </form>
  );
}
