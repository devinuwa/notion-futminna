"use client";

import { useState } from "react";
import Link from "next/link";
import TicketCard from "@/components/TicketCard";
import type { RegistrationRow } from "@/lib/types";

const input =
  "w-full rounded-[10px] border-2 border-ink bg-white px-4 py-3 text-[16px] placeholder:text-[#8A8A82]";
const label = "mb-2 block text-[14px] font-bold";

export default function EventRegisterForm({
  slug,
  eventTitle,
  registrationOpen,
}: {
  slug: string;
  eventTitle: string;
  registrationOpen: boolean;
}) {
  const [mode, setMode] = useState<"member" | "guest">("member");
  const [memberRef, setMemberRef] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    ticket: RegistrationRow;
    name: string;
    already: boolean;
    isGuest: boolean;
  } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/events/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "member"
            ? { member_ref: memberRef, website }
            : { guest_name: guestName, guest_email: guestEmail, website },
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Registration failed.");
      if (data.ticket) {
        setResult({
          ticket: data.ticket,
          name: data.name || guestName || "Member",
          already: !!data.already,
          isGuest: !!data.isGuest,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  };

  if (!registrationOpen) {
    return (
      <p className="rounded-[10px] border-2 border-dashed border-ink/40 bg-card px-4 py-4 text-[15px] text-muted">
        Registration is not open for this event right now.
      </p>
    );
  }

  if (result) {
    return (
      <div aria-live="polite">
        <p className="mb-4 rounded-[10px] border-2 border-ink bg-green-soft px-4 py-3 text-[15px]">
          {result.already
            ? "You were already registered — here is your ticket again."
            : "You are registered. Save your ticket code or screenshot this ticket."}
        </p>
        <TicketCard
          name={result.name}
          ticketCode={result.ticket.ticket_code}
          eventTitle={eventTitle}
          checkedIn={!!result.ticket.checked_in_at}
        />
        {result.isGuest && (
          <p className="mt-4 max-w-[420px] text-[15px] leading-relaxed text-muted">
            You registered as a guest.{" "}
            <Link href="/join" className="font-bold text-green hover:underline">
              Join as a member
            </Link>{" "}
            to get a permanent member ID and faster check-in next time.
          </p>
        )}
        <p className="mt-4 text-[15px]">
          <Link
            href={`/e/${slug}/check-in`}
            className="font-bold text-green hover:underline"
          >
            Go to the check-in page →
          </Link>{" "}
          <span className="text-muted">
            (opens 2 hours before the event starts)
          </span>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="max-w-[480px]">
      <div
        role="tablist"
        aria-label="Registration type"
        className="mb-5 flex gap-2"
      >
        {(["member", "guest"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`rounded-full border-2 border-ink px-4 py-2 font-mono text-[13px] font-bold ${
              mode === m ? "bg-ink text-white" : "bg-card hover:bg-green-soft"
            }`}
          >
            {m === "member" ? "I am a member" : "I am a guest"}
          </button>
        ))}
      </div>

      {mode === "member" ? (
        <div>
          <label className={label} htmlFor="member_ref">
            Member ID or member email
          </label>
          <input
            id="member_ref"
            className={input}
            required
            placeholder="NFM-26-0001 or you@example.com"
            value={memberRef}
            onChange={(e) => setMemberRef(e.target.value)}
          />
          <p className="mt-2 text-[13px] text-muted">
            Not a member yet?{" "}
            <Link href="/join" className="font-bold text-green hover:underline">
              Register once here
            </Link>{" "}
            — it takes a minute.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className={label} htmlFor="guest_name">
              Full name
            </label>
            <input
              id="guest_name"
              className={input}
              required
              autoComplete="name"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
            />
          </div>
          <div>
            <label className={label} htmlFor="guest_email">
              Email address
            </label>
            <input
              id="guest_email"
              type="email"
              className={input}
              required
              autoComplete="email"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-[10px] border-2 border-ink bg-[#FDECEC] px-4 py-3 text-[15px] font-semibold">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="mt-5 w-full rounded-[10px] border-2 border-ink bg-green px-5 py-3 text-[16px] font-bold text-white shadow-card-sm disabled:opacity-60 sm:w-auto"
      >
        {busy ? "Registering…" : "Register for this event"}
      </button>
    </form>
  );
}
