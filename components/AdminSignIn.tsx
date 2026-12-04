"use client";

import { useState } from "react";
import Image from "next/image";
import { siteAsset } from "@/lib/supabase/public";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export default function AdminSignIn({
  signedInEmail,
}: {
  signedInEmail?: string | null;
}) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const sendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setMessage(null);
    const supabase = createBrowserSupabase();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/admin`,
      },
    });
    if (error) {
      setState("error");
      setMessage("Could not send the sign-in link. Check the email and try again.");
    } else {
      setState("sent");
      setMessage(
        "Sign-in link sent. Open it from this device and you will land back here, signed in.",
      );
    }
  };

  const signOut = async () => {
    const supabase = createBrowserSupabase();
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col justify-center px-5 py-10">
      <Image
        src={siteAsset("lockup.png")}
        alt="Notion @ FUTMINNA"
        width={198}
        height={38}
        className="h-[34px] w-auto"
      />
      <h1 className="mt-6 font-display text-[28px]">Admin sign-in</h1>
      {signedInEmail ? (
        <>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            You are signed in as <b className="text-ink">{signedInEmail}</b>,
            but that email is not on the admin allowlist, so the dashboard
            stays locked.
          </p>
          <button
            type="button"
            onClick={signOut}
            className="mt-6 rounded-[10px] border-2 border-ink bg-ink px-5 py-3 font-bold text-white"
          >
            Sign out
          </button>
        </>
      ) : (
        <>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Only the core team&apos;s allowlisted emails can enter. We will
            email you a one-tap sign-in link — no password needed.
          </p>
          <form onSubmit={sendLink} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-[14px] font-bold">
                Admin email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-[10px] border-2 border-ink bg-white px-4 py-3 text-[16px]"
                placeholder="you@example.com"
              />
            </div>
            {message && (
              <p role="status" className="rounded-[10px] border border-ink/20 bg-green-soft px-4 py-3 text-[14px]">
                {message}
              </p>
            )}
            <button
              type="submit"
              disabled={state === "sending"}
              className="w-full rounded-[10px] border-2 border-ink bg-green px-5 py-3 font-bold text-white disabled:opacity-60"
            >
              {state === "sending" ? "Sending…" : "Email me a sign-in link"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
