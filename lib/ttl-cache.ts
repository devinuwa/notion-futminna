// Tiny in-memory TTL cache with in-flight coalescing, for hot read paths
// that many players hit at once (quiz state polling, public health).
// Per serverless instance: it does not replace the CDN cache headers on
// those routes, it just stops a burst on one instance from turning into
// a burst of identical database queries. Rejections are never cached.

interface Entry<T> {
  value: T;
  expiresAt: number;
}

export class TtlCache<T> {
  private entries = new Map<string, Entry<T>>();
  private inflight = new Map<string, Promise<T>>();

  constructor(private ttlMs: number) {}

  async getOrLoad(
    key: string,
    loader: () => Promise<T>,
    shouldCache: (value: T) => boolean = () => true,
  ): Promise<T> {
    const now = Date.now();
    const hit = this.entries.get(key);
    if (hit && hit.expiresAt > now) return hit.value;

    const pending = this.inflight.get(key);
    if (pending) return pending;

    const promise = loader()
      .then((value) => {
        if (shouldCache(value)) {
          this.entries.set(key, { value, expiresAt: Date.now() + this.ttlMs });
        }
        return value;
      })
      .finally(() => {
        this.inflight.delete(key);
      });
    this.inflight.set(key, promise);
    return promise;
  }

  clear() {
    this.entries.clear();
    this.inflight.clear();
  }
}
