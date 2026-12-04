"use client";

import { useMemo, useState } from "react";
import type { MemberRow } from "@/lib/types";
import { formatDay } from "@/lib/format";

function toCsv(members: MemberRow[]): string {
  const esc = (v: string | null | undefined) =>
    `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    ["Member ID", "Full name", "Email", "Phone", "Department", "Level", "Joined"],
    ...members.map((m) => [
      m.member_code || "",
      m.full_name,
      m.email,
      m.phone || "",
      m.department || "",
      m.level || "",
      m.created_at.slice(0, 10),
    ]),
  ];
  return rows.map((r) => r.map(esc).join(",")).join("\n");
}

export default function MembersTable({ members }: { members: MemberRow[] }) {
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("");
  const [level, setLevel] = useState("");

  const departments = useMemo(
    () => [...new Set(members.map((m) => m.department).filter(Boolean))] as string[],
    [members],
  );
  const levels = useMemo(
    () => [...new Set(members.map((m) => m.level).filter(Boolean))] as string[],
    [members],
  );

  const filtered = members.filter((m) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      m.full_name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      (m.member_code || "").toLowerCase().includes(q);
    return matchesQ && (!dept || m.department === dept) && (!level || m.level === level);
  });

  const exportCsv = () => {
    const blob = new Blob([toCsv(filtered)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "notion-futminna-members.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const control =
    "rounded-[8px] border border-ink/25 bg-white px-3 py-2 text-[14px]";

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label htmlFor="member-search" className="mb-1 block text-[13px] font-bold">
            Search
          </label>
          <input
            id="member-search"
            className={`${control} w-full`}
            placeholder="Name, email or member ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="member-dept" className="mb-1 block text-[13px] font-bold">
            Department
          </label>
          <select id="member-dept" className={control} value={dept} onChange={(e) => setDept(e.target.value)}>
            <option value="">All departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="member-level" className="mb-1 block text-[13px] font-bold">
            Level
          </label>
          <select id="member-level" className={control} value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">All levels</option>
            {levels.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="rounded-[8px] border border-line bg-ink px-4 py-2 text-[14px] font-bold text-white"
        >
          Export CSV
        </button>
      </div>

      <p className="mt-4 text-[13px] text-muted" aria-live="polite">
        Showing {filtered.length} of {members.length} members
      </p>

      {filtered.length === 0 ? (
        <p className="mt-3 rounded-[10px] border border-dashed border-ink/30 bg-white px-4 py-6 text-[14px] text-muted">
          No members match. Try clearing the search or filters.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-[10px] border border-ink/15 bg-white">
          <table className="w-full min-w-[720px] text-left text-[14px]">
            <thead>
              <tr className="border-b border-ink/15 bg-paper text-[12px] uppercase tracking-wide text-muted">
                <th className="px-4 py-3">Member ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr key={m.id} className="border-b border-ink/8 last:border-0">
                  <td className="px-4 py-3 font-mono text-[13px] font-bold text-green">
                    {m.member_code || "Not set"}
                  </td>
                  <td className="px-4 py-3 font-semibold">{m.full_name}</td>
                  <td className="px-4 py-3">{m.email}</td>
                  <td className="px-4 py-3">{m.department || "Not set"}</td>
                  <td className="px-4 py-3">{m.level || "Not set"}</td>
                  <td className="px-4 py-3">{formatDay(m.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
