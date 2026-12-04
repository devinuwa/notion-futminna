import AdminShell from "@/components/AdminShell";
import AdminSignIn from "@/components/AdminSignIn";
import { createAuthClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createAuthClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) return <AdminSignIn />;
  if (!isAdminEmail(user.email)) return <AdminSignIn signedInEmail={user.email} />;
  return <AdminShell email={user.email}>{children}</AdminShell>;
}
