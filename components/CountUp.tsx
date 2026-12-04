"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// Animated number in the style of the Freebuff counter: when it first
// scrolls into view it counts up from 0 to the real value with an ease-out
// roll; when the value changes later (the live member count) it rolls to
// the new number. Reduced motion shows the final number immediately.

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

export default function CountUp({
  value,
  suffix = "",
  duration = 1600,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const [started, setStarted] = useState(false);
  const currentRef = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setStarted(true);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const reduced = usePrefersReduced();

  useEffect(() => {
    if (!started || reduced) return;
    const from = currentRef.current;
    const to = value;
    const dur = from === 0 ? duration : 600;
    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const v = Math.round(from + (to - from) * eased);
      currentRef.current = v;
      setDisplay(v);
      if (t < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [started, value, duration, reduced]);

  return (
    <span ref={ref}>
      {(reduced ? value : display).toLocaleString("en-US")}
      {suffix}
    </span>
  );
}
