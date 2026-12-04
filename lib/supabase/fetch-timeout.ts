// Fetch with a hard timeout, used by every Supabase client. Without it, a
// slow or unreachable database would hang server rendering indefinitely;
// with it, pages fall back to their designed empty states within seconds.
export function fetchWithTimeout(timeoutMs = 5000): typeof fetch {
  return (input, init) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    const signal = init?.signal
      ? AbortSignal.any([init.signal, controller.signal])
      : controller.signal;
    return fetch(input, { ...init, signal }).finally(() => clearTimeout(id));
  };
}
