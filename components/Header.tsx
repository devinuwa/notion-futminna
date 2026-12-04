"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { siteAsset } from "@/lib/supabase/public";

const LINKS = [
  { href: "/#events", label: "Events" },
  { href: "/#announcements", label: "Announcements" },
  { href: "/#about", label: "About" },
  { href: "/#tools", label: "Templates & Tools" },
  { href: "/#team", label: "Team" },
  { href: "/join", label: "Join" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-paper">
      <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-4 px-5 py-3">
        <Link href="/" aria-label="Notion @ FUTMINNA — home">
          <Image
            src={siteAsset("lockup.png")}
            alt="Notion @ FUTMINNA"
            width={198}
            height={38}
            className="h-[34px] w-auto"
            priority
          />
        </Link>
        <button
          type="button"
          className="rounded-lg border-2 border-ink px-3 py-2.5 text-sm font-bold md:hidden"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen((v) => !v)}
        >
          Menu
        </button>
        <nav
          id="main-nav"
          aria-label="Main"
          className={`${open ? "flex" : "hidden"} w-full flex-col items-start gap-4 py-2 md:flex md:w-auto md:flex-row md:items-center md:py-0`}
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-[15px] font-semibold hover:text-green"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <a
            className="inline-block rounded-[10px] border-2 border-ink bg-green px-5 py-2 text-[15px] font-bold text-white shadow-card-sm transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            href="https://chat.whatsapp.com/GyQ2Y5RPpAlGL1fM9l625i"
            target="_blank"
            rel="noopener"
          >
            Join the Community
          </a>
        </nav>
      </div>
    </header>
  );
}
