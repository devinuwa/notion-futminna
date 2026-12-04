// Date formatting helpers (Africa/Lagos). Safe to import anywhere.

export function formatEventDate(iso: string): string {
  const d = new Date(iso);
  return d
    .toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    })
    .toUpperCase();
}

export function formatEventTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Lagos",
  });
}

export function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

export function formatDateTimeLocal(iso: string | null): string {
  if (!iso) return "—";
  return `${formatDay(iso)} · ${formatEventTime(iso)}`;
}
