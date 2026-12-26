"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { siteAsset } from "@/lib/supabase/public";

const LINKS = [
  { href: "/#events", label: "Events" },
  { href: "/#announcements", label: "Announcements" },
  { href: "/#about", label: "About" },
  { href: "/#tools", label: "Templates and Tools" },
  { href: "/#team", label: "Team" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-5 py-3">
        <Link href="/" aria-label="Notion @ FUTMINNA home" className="relative shrink-0">
          <svg aria-hidden="true" viewBox="0 0 48 40" className="absolute -left-1 -top-2 z-10 h-6 w-8 -rotate-12">
            <path d="M6 30 C10 12 24 4 40 8 C32 12 28 20 30 30 Z" fill="#C1272D" />
            <rect x="3" y="28" width="32" height="8" rx="4" fill="#FFFFFF" stroke="#E4E1D8" />
            <circle cx="41" cy="8" r="6" fill="#FFFFFF" stroke="#E4E1D8" />
          </svg>
          <Image
            src={siteAsset("lockup.png")}
            alt="Notion @ FUTMINNA"
            width={198}
            height={38}
            className="h-[32px] w-auto"
            priority
          />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-2 lg:flex">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-2 text-[15px] font-medium transition-colors hover:bg-white hover:text-green"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/join"
            className="inline-flex min-h-[44px] items-center rounded-[10px] bg-green px-4 py-2 text-[15px] font-semibold text-white transition-colors hover:bg-green-deep"
          >
            Join the community
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] hover:bg-[#ECEAE2] lg:hidden"
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {open ? (
                <path d="M5 5l14 14M19 5L5 19" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="main-nav"
          aria-label="Menu"
          className="border-t border-line lg:hidden"
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex min-h-[44px] items-center px-5 text-[15px] font-medium hover:text-green"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
