"use client";

import { useEffect, useState } from "react";
import CountUp from "@/components/CountUp";

// Live member count. The server renders the current value; this component
// then polls /api/member-count so the number updates on its own when new
// members join (members table is not publicly readable, so the count comes
// from a server route that returns only the number).
export default function MemberCount({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const res = await fetch("/api/member-count", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { count: number };
        if (alive && typeof data.count === "number") setCount(data.count);
      } catch {
        // Keep the last known value.
      }
    };
    const id = setInterval(tick, 30000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  return (
    <span aria-live="polite">
      <CountUp value={count} />
    </span>
  );
}
