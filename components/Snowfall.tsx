"use client";

import { useEffect, useState } from "react";

/* Brief Christmas snow on load. Fades out after a few seconds and
   never runs under prefers-reduced-motion (DESIGN.md). */
export default function Snowfall() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShow(true);
    const t = setTimeout(() => setShow(false), 6500);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  const flakes = Array.from({ length: 60 }, (_, i) => {
    const left = (i * 37.7) % 100;
    const size = 3 + ((i * 13) % 6);
    const delay = (i % 20) * 0.18;
    const duration = 3.2 + ((i * 7) % 30) / 10;
    const drift = ((i * 29) % 61) - 30;
    return { left, size, delay, duration, drift, key: i };
  });

  return (
    <div aria-hidden="true" className="snowfall">
      {flakes.map((f) => (
        <span
          key={f.key}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              animationDelay: `${f.delay}s`,
              animationDuration: `${f.duration}s`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
