import type { MetadataRoute } from "next";
import { getEvents } from "@/lib/data";

const BASE = "https://notion-futminna.vercel.app";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const all = await getEvents();
  const events = all.map((e) => ({
    url: `${BASE}/e/${e.slug}`,
    lastModified: new Date(e.starts_at),
  }));
  return [
    { url: `${BASE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/join`, changeFrequency: "monthly", priority: 0.8 },
    ...events,
  ];
}
