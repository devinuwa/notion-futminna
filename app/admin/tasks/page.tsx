import TasksBoard from "@/components/TasksBoard";
import { createAdminClient } from "@/lib/supabase/admin";
import { adminEmails, adminLabel, getAdminEmail } from "@/lib/admin-auth";
import type { AdminTaskRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminTasksPage() {
  let tasks: AdminTaskRow[] = [];
  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("admin_tasks")
      .select("*")
      .order("created_at", { ascending: false });
    tasks = (data || []) as AdminTaskRow[];
  } catch {
    // Empty state below.
  }

  // The layout already blocks non-admins; this only drives highlighting.
  const me = ((await getAdminEmail().catch(() => null)) || "").toLowerCase();

  return (
    <div>
      <h1 className="font-display text-[26px]">Tasks</h1>
      <p className="mt-1 max-w-[640px] text-[14px] leading-relaxed text-muted">
        Work shared between the three admins. Tasks assigned to you are
        highlighted at the top.
      </p>
      <div className="mt-6">
        <TasksBoard
          initialTasks={tasks}
          admins={adminEmails().map((email) => ({ email, label: adminLabel(email) }))}
          me={me}
        />
      </div>
    </div>
  );
}
