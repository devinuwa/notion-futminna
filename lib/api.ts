import { NextResponse } from "next/server";
import { getAdminEmail } from "@/lib/admin-auth";

// Shared guard for /api/admin/* routes. Returns the admin email, or a 401
// response the handler should return as-is.
export async function adminGuard(): Promise<
  { email: string } | { response: NextResponse }
> {
  const email = await getAdminEmail();
  if (!email) {
    return {
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { email };
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function serverError(message = "Something went wrong.") {
  return NextResponse.json({ error: message }, { status: 500 });
}
