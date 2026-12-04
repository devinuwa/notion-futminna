import Image from "next/image";
import { siteAsset } from "@/lib/supabase/public";

// Simplified gallery management (noted in PROGRESS.md): the home page
// highlights reel uses these eight photos. Replacing one means swapping the
// file in the repo (public/assets/highlights) or the photos bucket (site/
// prefix) — a full upload UI is a later improvement.
const HIGHLIGHTS = [
  { src: "h1.jpg", cap: "BUILDING LIVE" },
  { src: "h2.jpg", cap: "TEAM PHOTO" },
  { src: "h3.jpg", cap: "BUILDATHON WINNERS" },
  { src: "h4.jpg", cap: "AWARDS" },
  { src: "h5.jpg", cap: "CERTIFICATES" },
  { src: "h6.jpg", cap: "PRIZE PRESENTATION" },
  { src: "h7.jpg", cap: "GIFTS & GOODIES" },
  { src: "h8.jpg", cap: "THE WHOLE FAMILY" },
];

export default function AdminGalleryPage() {
  return (
    <div>
      <h1 className="font-display text-[26px]">Gallery</h1>
      <p className="mt-1 max-w-[640px] text-[14px] leading-relaxed text-muted">
        The photos in the home page highlights reel (“The Build Session, in
        pictures”). To change one, replace the file with the same name in the
        site assets — the caption list lives in the Sections component. A
        drag-and-drop manager is planned; this page is the simple version.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {HIGHLIGHTS.map((h) => (
          <figure
            key={h.src}
            className="overflow-hidden rounded-[10px] border border-ink/15 bg-white"
          >
            <Image
              src={siteAsset(`highlights/${h.src}`)}
              alt={h.cap}
              width={400}
              height={290}
              className="h-[140px] w-full object-cover"
            />
            <figcaption className="px-3 py-2 font-mono text-[11px] font-bold text-green">
              {h.cap} · {h.src}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
