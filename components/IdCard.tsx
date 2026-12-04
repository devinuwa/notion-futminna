"use client";

import { forwardRef } from "react";
import Image from "next/image";
import { siteAsset } from "@/lib/supabase/public";

export interface IdCardData {
  full_name: string;
  member_code: string;
  department: string | null;
  level: string | null;
  photoUrl: string | null;
}

// The downloadable member ID card. Rendered in the browser and exported to
// PNG with html-to-image from the confirmation view.
const IdCard = forwardRef<HTMLDivElement, { member: IdCardData }>(
  function IdCard({ member }, ref) {
    const initials = member.full_name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("");
    return (
      <div
        ref={ref}
        className="w-[340px] max-w-full rounded-[14px] border-2 border-ink bg-card p-5 shadow-card"
        style={{ fontFamily: "var(--font-archivo), sans-serif" }}
      >
        <div className="flex items-center justify-between gap-3">
          <Image
            src={siteAsset("lockup.png")}
            alt="Notion @ FUTMINNA"
            width={170}
            height={32}
            className="h-8 w-auto"
          />
          <span className="rounded-full border-2 border-ink bg-green-soft px-3 py-1 font-mono text-[11px] font-bold">
            MEMBER
          </span>
        </div>
        <div className="mt-5 flex items-center gap-4">
          {member.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={member.photoUrl}
              alt=""
              className="h-[92px] w-[92px] rounded-[10px] border-2 border-ink object-cover"
              crossOrigin="anonymous"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-[92px] w-[92px] items-center justify-center rounded-[10px] border-2 border-ink bg-green-soft font-display text-[26px]"
            >
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-[19px] font-bold leading-tight">
              {member.full_name}
            </p>
            <p className="mt-1 font-mono text-[15px] font-bold text-green">
              {member.member_code}
            </p>
            <p className="mt-1 text-[13px] text-[#5C5C55]">
              {[member.department, member.level ? `${member.level} Level` : null]
                .filter(Boolean)
                .join(" · ") || "FUTMinna"}
            </p>
          </div>
        </div>
        <p className="mt-5 border-t-2 border-dashed border-ink/30 pt-3 font-mono text-[11px] leading-relaxed text-[#5C5C55]">
          Notion @ FUTMINNA · Federal University of Technology, Minna ·
          Learn. Build. Connect.
        </p>
      </div>
    );
  },
);

export default IdCard;
