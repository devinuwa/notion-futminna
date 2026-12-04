"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// A looping, animated mock of a member's Student OS dashboard inside a
// phone frame: the same idea as the Freebuff product film: the dashboard
// works through a small story on its own. Scene 1: today's tasks get
// checked off and the progress bar fills. Scene 2: a new note page appears
// with a typed summary line. Scene 3: the autopilot banner creates tasks
// from the timetable. Then it fades and loops. It only animates while on
// screen, and reduced motion gets the finished state, still.
const TASKS = [
  "Submit ELE 511 assignment",
  "Revise MCE 512 notes",
  "Print workshop handout",
];
const AUTO_ROWS = [
  "Mon 2:00 PM: MCE 532 prep",
  "Wed 8:00 AM: MCE 513 lab",
  "Fri 10:00 AM: MCE 512 tutorial",
];
const CAPTIONS = ["Track assignments", "Take smart notes", "Put it on autopilot"];
const LAST_STEP = 9;

function Check({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border border-line transition-colors duration-300 ${
        on ? "bg-green" : "bg-white"
      }`}
    >
      <svg
        viewBox="0 0 12 12"
        className={`h-3 w-3 transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}
        fill="none"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 6.5 4.8 9 10 3" />
      </svg>
    </span>
  );
}


function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function usePrefersReduced() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

export default function DashboardDemo() {
  const [rawStep, setRawStep] = useState(0);
  const [running, setRunning] = useState(false);
  const reduced = usePrefersReduced();
  const step = reduced ? 8 : rawStep;
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setRunning(entries.some((e) => e.isIntersecting)),
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !running) return;
    // The fade-out step is short (450ms) so the loop never sits on a blank
    // phone; every story step gets 1400ms.
    const id = setTimeout(
      () => setRawStep((s) => (s >= LAST_STEP ? 0 : s + 1)),
      rawStep === LAST_STEP ? 450 : 1400
    );
    return () => clearTimeout(id);
  }, [running, rawStep, reduced]);

  const checked = step >= 7 ? 3 : step >= 3 ? 3 : step >= 2 ? 2 : step >= 1 ? 1 : 0;
  const progress = Math.round((checked / TASKS.length) * 100);
  const showNote = step >= 4;
  const showAuto = step >= 6;
  const scene = step <= 3 ? 0 : step <= 5 ? 1 : 2;
  const fading = step === LAST_STEP;

  return (
    <div ref={wrapRef}>
      <div className="mx-auto w-[300px] max-w-full rounded-[40px] border-[3px] border-ink bg-ink p-[6px]">
        <div className="relative overflow-hidden rounded-[34px] bg-white">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-2 z-10 h-[18px] w-[86px] -translate-x-1/2 rounded-full bg-ink"
          />
          <div
            role="img"
            aria-label="Animation of a Student OS dashboard in Notion: tasks being checked off, a new note page, and tasks created automatically from a timetable."
            className={`px-4 pb-5 pt-10 transition-opacity duration-500 ${
              fading ? "opacity-0" : "opacity-100"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-line bg-green-soft font-display text-[13px]">
                  N
                </span>
                <span className="text-[15px] font-bold">Student OS</span>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line bg-gold text-[12px] font-bold">
                A
              </span>
            </div>

            <p className="mt-4 font-display text-[19px] leading-tight">
              Good morning, Ada
            </p>
            <p className="mt-1 text-[13px] text-muted">
              Here is your day at a glance.
            </p>

            <div className="mt-4 rounded-[12px] border border-line bg-card p-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-green">
                Today
              </p>
              <ul className="mt-2 space-y-2">
                {TASKS.map((task, i) => {
                  const on = i < checked;
                  return (
                    <li key={task} className="flex items-center gap-2">
                      <Check on={on} />
                      <span
                        className={`text-[13px] transition-colors duration-300 ${
                          on ? "text-muted line-through" : "font-medium"
                        }`}
                      >
                        {task}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex items-center gap-2">
                <div className="h-[10px] flex-1 overflow-hidden rounded-full border border-line bg-white">
                  <div
                    className="h-full bg-green transition-all duration-700"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="font-mono text-[11px] font-bold">
                  {progress}%
                </span>
              </div>
              <p
                className={`mt-2 inline-block rounded-full border border-line bg-green-soft px-2 py-0.5 text-[11px] font-bold transition-all duration-500 ${
                  checked === 3
                    ? "translate-y-0 opacity-100"
                    : "translate-y-1 opacity-0"
                }`}
              >
                All done for today
              </p>
            </div>

            <div
              className={`mt-3 rounded-[12px] border border-line bg-card p-3 transition-all duration-500 ${
                showNote
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-2 opacity-0"
              }`}
            >
              <p className="font-mono text-[11px] font-bold uppercase tracking-wide text-green">
                Latest note · just now
              </p>
              <p className="mt-1 text-[13px] font-bold">
                MCE 512: Vibration notes
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-muted">
                Summary: free vibration of a single degree of freedom system
                {step >= 5 ? ", with the damping cases." : ""}
                <span className="ml-0.5 inline-block h-[12px] w-[7px] animate-pulse bg-ink align-middle" />
              </p>
            </div>

            <div
              className={`mt-3 rounded-[12px] border border-line bg-green-soft p-3 transition-all duration-500 ${
                showAuto
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-2 opacity-0"
              }`}
            >
              <p className="text-[13px] font-bold">
                Autopilot created 3 tasks from your timetable
              </p>
              <ul className="mt-2 space-y-1">
                {AUTO_ROWS.map((row, i) => (
                  <li
                    key={row}
                    className={`rounded-[8px] border border-line bg-white px-2 py-1 font-mono text-[11px] transition-all duration-500 ${
                      step >= 6 + i
                        ? "translate-y-0 opacity-100"
                        : "translate-y-1 opacity-0"
                    }`}
                  >
                    {row}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2" aria-hidden="true">
        {CAPTIONS.map((caption, i) => (
          <span
            key={caption}
            className={`rounded-full border border-line px-3 py-1.5 font-mono text-[12px] font-bold transition-colors duration-500 ${
              scene === i ? "bg-ink text-white" : "bg-card text-ink"
            }`}
          >
            {caption}
          </span>
        ))}
      </div>
    </div>
  );
}
