import MembersTable from "@/components/MembersTable";
import { createAdminClient } from "@/lib/supabase/admin";
import type { MemberRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminMembersPage() {
  let members: MemberRow[] = [];
  let failed = false;
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("members")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (error) failed = true;
    else members = (data || []) as MemberRow[];
  } catch {
    failed = true;
  }

  return (
    <div>
      <h1 className="font-display text-[26px]">Members</h1>
      <p className="mt-1 text-[14px] text-muted">
        Everyone who has registered on the site. Search, filter, or export the
        list as CSV.
      </p>
      {failed ? (
        <p role="alert" className="mt-6 rounded-[10px] border border-ink/20 bg-[#FDECEC] px-4 py-3 text-[14px]">
          The members list could not be loaded. Refresh in a moment.
        </p>
      ) : (
        <div className="mt-6">
          <MembersTable members={members} />
        </div>
      )}
    </div>
  );
}
