"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { siteAsset } from "@/lib/supabase/public";
import { createBrowserSupabase } from "@/lib/supabase/browser";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/members", label: "Members" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/quiz", label: "Quiz" },
  { href: "/admin/winners", label: "Quiz winners" },
  { href: "/admin/email", label: "Email" },
  { href: "/admin/tasks", label: "Tasks" },
  { href: "/admin/gallery", label: "Gallery" },
];

export default function AdminShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const signOut = async () => {
    const supabase = createBrowserSupabase();
    await supabase.auth.signOut();
    router.refresh();
  };

  const linkCls = (href: string) =>
    `block rounded-[8px] px-3 py-2 text-[14px] font-semibold ${
      pathname === href
        ? "bg-ink text-white"
        : "text-ink hover:bg-green-soft"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-[#FBFBF9] md:flex-row">
      {/* Sidebar (desktop) / top bar (mobile) */}
      <aside className="border-b border-ink/15 bg-white md:sticky md:top-0 md:h-screen md:w-[232px] md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" aria-label="Admin home">
            <Image
              src={siteAsset("lockup.png")}
              alt="Notion @ FUTMINNA"
              width={150}
              height={29}
              className="h-[26px] w-auto"
            />
          </Link>
          <span className="rounded-full bg-green-soft px-2 py-1 font-mono text-[11px] font-bold text-green">
            ADMIN
          </span>
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible"
        >
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`${linkCls(n.href)} whitespace-nowrap`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden px-4 pb-4 md:mt-auto md:block">
          <p className="truncate text-[12px] text-muted" title={email}>
            {email}
          </p>
          <button
            type="button"
            onClick={signOut}
            className="mt-2 w-full rounded-[8px] border border-ink/25 px-3 py-2 text-[13px] font-semibold hover:bg-paper"
          >
            Sign out
          </button>
          <Link href="/" className="mt-2 block text-center text-[13px] font-semibold text-green hover:underline">
            View public site
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between px-4 pt-3 md:hidden">
          <p className="truncate text-[12px] text-muted">{email}</p>
          <button
            type="button"
            onClick={signOut}
            className="rounded-[8px] border border-ink/25 px-3 py-1 text-[13px] font-semibold"
          >
            Sign out
          </button>
        </div>
        <main className="mx-auto w-full max-w-[1024px] px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
