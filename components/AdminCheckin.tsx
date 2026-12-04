"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import type { AttendeeRow } from "@/app/admin/events/[id]/checkin/page";

// Door check-in console.
// - Search the attendee list and tap "Check in" (method: manual).
// - Type or paste a ticket code / member ID / email (method: code).
// - Scan a ticket QR with the camera where the browser supports the
//   BarcodeDetector API (method: qr); everywhere else the code printed
//   under the QR is typed instead — that is the deliberate fallback.
// - Live attendance: Supabase Realtime on registrations, with a 15-second
//   polling fallback via router.refresh().

export default function AdminCheckin({
  eventId,
  initialAttendees,
}: {
  eventId: string;
  initialAttendees: AttendeeRow[];
}) {
  const router = useRouter();
  // Attendees come from the server component; every action and the
  // realtime/polling loop calls router.refresh(), which re-renders this
  // component with fresh data — no local copy to keep in sync.
  const attendees = initialAttendees;
  const [query, setQuery] = useState("");
  const [code, setCode] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Realtime + polling fallback.
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    try {
      const supabase = createBrowserSupabase();
      const channel = supabase
        .channel(`checkin-${eventId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "registrations",
            filter: `event_id=eq.${eventId}`,
          },
          () => router.refresh(),
        )
        .subscribe();
      cleanup = () => {
        void supabase.removeChannel(channel);
      };
    } catch {
      // Realtime unavailable — polling below still applies.
    }
    const poll = setInterval(() => router.refresh(), 15000);
    return () => {
      clearInterval(poll);
      cleanup?.();
    };
  }, [eventId, router]);

  const checkedIn = attendees.filter((a) => a.checked_in_at).length;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return attendees;
    return attendees.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.detail.toLowerCase().includes(q) ||
        a.ticket_code.toLowerCase().includes(q),
    );
  }, [attendees, query]);

  const post = async (payload: Record<string, unknown>) => {
    const res = await fetch(`/api/admin/events/${eventId}/checkin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Check-in failed.");
    return json as { message?: string };
  };

  const checkInRow = async (a: AttendeeRow) => {
    setBusyId(a.id);
    setError(null);
    setNotice(null);
    try {
      const json = await post({ registrationId: a.id, method: "manual" });
      setNotice(json.message || `${a.name} checked in.`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check-in failed.");
    } finally {
      setBusyId(null);
    }
  };

  const checkInCode = async (value: string, method: "code" | "qr") => {
    setError(null);
    setNotice(null);
    try {
      const json = await post({ code: value, method });
      setNotice(json.message || "Checked in.");
      setCode("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check-in failed.");
    }
  };

  const stopScan = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };

  const startScan = async () => {
    setError(null);
    const Detector = (
      window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (v: HTMLVideoElement) => Promise<Array<{ rawValue: string }>> } }
    ).BarcodeDetector;
    if (!Detector || !navigator.mediaDevices?.getUserMedia) {
      setError(
        "This browser cannot scan QR codes. Type the code printed under the QR instead.",
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setScanning(true);
      requestAnimationFrame(async () => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play().catch(() => {});
        const detector = new Detector({ formats: ["qr_code"] });
        const tick = async () => {
          if (!streamRef.current) return;
          try {
            const codes = await detector.detect(video);
            if (codes.length > 0 && codes[0].rawValue) {
              const value = codes[0].rawValue;
              stopScan();
              void checkInCode(value, "qr");
              return;
            }
          } catch {
            // Keep trying until stopped.
          }
          setTimeout(tick, 300);
        };
        void tick();
      });
    } catch {
      setError("Camera access was blocked. Type the code instead.");
      setScanning(false);
    }
  };

  useEffect(() => () => stopScan(), []);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="rounded-[10px] border border-ink/15 bg-white px-4 py-2 text-[15px]" role="status">
          Checked in: <b className="font-mono">{checkedIn}</b> of{" "}
          <b className="font-mono">{attendees.length}</b>
        </p>
        <div
          className="h-3 min-w-[160px] flex-1 overflow-hidden rounded-full border border-ink/20 bg-white"
          role="progressbar"
          aria-valuenow={checkedIn}
          aria-valuemax={attendees.length}
          aria-label="Attendance"
        >
          <div
            className="h-full bg-green transition-all"
            style={{
              width: attendees.length
                ? `${Math.round((checkedIn / attendees.length) * 100)}%`
                : "0%",
            }}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-[10px] border border-ink/15 bg-white p-4 sm:grid-cols-[1fr_auto_auto]">
        <div>
          <label className="mb-1 block text-[13px] font-bold" htmlFor="door-code">
            Ticket code, member ID or email
          </label>
          <input
            id="door-code"
            className="w-full rounded-[8px] border border-ink/25 px-3 py-2 font-mono text-[14px] uppercase"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="NF-TKT-XXXXXX"
            autoComplete="off"
          />
        </div>
        <button
          type="button"
          onClick={() => code.trim() && void checkInCode(code.trim(), "code")}
          disabled={!code.trim()}
          className="self-end rounded-[8px] border-2 border-ink bg-green px-4 py-2 text-[14px] font-bold text-white disabled:opacity-60"
        >
          Check in code
        </button>
        {scanning ? (
          <button
            type="button"
            onClick={stopScan}
            className="self-end rounded-[8px] border border-ink/25 px-4 py-2 text-[14px] font-semibold"
          >
            Stop camera
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void startScan()}
            className="self-end rounded-[8px] border border-ink/25 px-4 py-2 text-[14px] font-semibold"
          >
            Scan ticket QR
          </button>
        )}
      </div>
      {scanning && (
        <video
          ref={videoRef}
          className="mt-3 w-full max-w-[420px] rounded-[10px] border-2 border-ink"
          muted
          playsInline
          aria-label="Camera view for scanning a ticket QR code"
        />
      )}

      {notice && (
        <p role="status" className="mt-3 rounded-[8px] bg-green-soft px-3 py-2 text-[14px] font-semibold">
          {notice}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-[14px] font-semibold text-[#9C1C1C]">
          {error}
        </p>
      )}

      <div className="mt-5">
        <label className="mb-1 block text-[13px] font-bold" htmlFor="door-search">
          Search attendees
        </label>
        <input
          id="door-search"
          className="w-full max-w-[420px] rounded-[8px] border border-ink/25 bg-white px-3 py-2 text-[14px]"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Name, member ID, email or ticket code"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="mt-4 rounded-[10px] border border-dashed border-ink/30 bg-white px-4 py-6 text-[14px] text-muted">
          {attendees.length === 0
            ? "No registrations for this event yet."
            : "No attendees match that search."}
        </p>
      ) : (
        <ul className="mt-4 grid gap-2">
          {filtered.map((a) => (
            <li
              key={a.id}
              className="flex flex-wrap items-center gap-3 rounded-[10px] border border-ink/15 bg-white px-4 py-3"
            >
              <div className="min-w-[200px] flex-1">
                <p className="text-[15px] font-bold">{a.name}</p>
                <p className="font-mono text-[12px] text-muted">
                  {a.detail} · Ticket {a.ticket_code}
                </p>
              </div>
              {a.checked_in_at ? (
                <span className="rounded-full bg-green-soft px-3 py-1 text-[13px] font-bold text-green">
                  Checked in{a.method ? ` · ${a.method}` : ""}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void checkInRow(a)}
                  disabled={busyId === a.id}
                  className="rounded-[8px] border-2 border-ink bg-ink px-4 py-2 text-[14px] font-bold text-white disabled:opacity-60"
                >
                  {busyId === a.id ? "Working…" : "Check in"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
