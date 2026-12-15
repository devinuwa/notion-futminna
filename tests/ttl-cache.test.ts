import { describe, expect, it, vi } from "vitest";
import { TtlCache } from "@/lib/ttl-cache";

describe("TtlCache", () => {
  it("serves the cached value within the TTL and reloads after it", async () => {
    vi.useFakeTimers();
    try {
      const cache = new TtlCache<number>(3000);
      const loader = vi.fn(async () => Math.random());
      const first = await cache.getOrLoad("k", loader);
      const second = await cache.getOrLoad("k", loader);
      expect(second).toBe(first);
      expect(loader).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(3001);
      await cache.getOrLoad("k", loader);
      expect(loader).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("coalesces concurrent loads into one loader call", async () => {
    const cache = new TtlCache<string>(3000);
    let calls = 0;
    const loader = async () => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 20));
      return "value";
    };
    const results = await Promise.all(
      Array.from({ length: 50 }, () => cache.getOrLoad("k", loader)),
    );
    expect(calls).toBe(1);
    expect(new Set(results).size).toBe(1);
  });

  it("does not cache values the predicate rejects, or rejections", async () => {
    const cache = new TtlCache<string | null>(3000);
    let calls = 0;
    const loader = async () => {
      calls += 1;
      return null;
    };
    await cache.getOrLoad("k", loader, (v) => v !== null);
    await cache.getOrLoad("k", loader, (v) => v !== null);
    expect(calls).toBe(2);

    const failing = new TtlCache<string>(3000);
    await expect(
      failing.getOrLoad("k", async () => {
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
    await expect(failing.getOrLoad("k", async () => "ok")).resolves.toBe("ok");
  });
});
