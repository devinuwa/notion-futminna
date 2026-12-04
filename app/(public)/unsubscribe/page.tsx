"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function UnsubscribeInner() {
  const params = useSearchParams();
  const email = params.get("email") || "";
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    const res = await fetch("/api/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setState(res.ok ? "done" : "error");
  };

  return (
    <div className="mx-auto max-w-[520px] py-14">
      <h1 className="font-display text-[30px]">Unsubscribe</h1>
      {state === "done" ? (
        <p className="mt-3 text-[16px] leading-relaxed text-muted" role="status">
          Done — <b className="text-ink">{email}</b> will no longer receive
          community emails from Notion @ FUTMINNA. You are still a member, and
          you can rejoin the mailing list any time by writing to
          notionfutminna@gmail.com.
        </p>
      ) : (
        <>
          <p className="mt-3 text-[16px] leading-relaxed text-muted">
            Stop community emails to <b className="text-ink">{email || "your address"}</b>?
            Event tickets you already hold stay valid.
          </p>
          <form onSubmit={submit} className="mt-5">
            <button
              type="submit"
              disabled={state === "busy" || !email}
              className="rounded-[10px] border-2 border-ink bg-ink px-5 py-3 font-bold text-white disabled:opacity-60"
            >
              {state === "busy" ? "Working…" : "Yes, unsubscribe me"}
            </button>
            {state === "error" && (
              <p role="alert" className="mt-3 text-[14px] font-semibold text-[#9C1C1C]">
                Something went wrong. Please try again.
              </p>
            )}
          </form>
        </>
      )}
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense>
      <UnsubscribeInner />
    </Suspense>
  );
}
