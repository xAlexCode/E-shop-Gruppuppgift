import { createClient } from "@/lib/supabase/server";

// POST /api/auth/logout: removes the login cookie and responds 200.
export async function POST() {
  const supabase = await createClient();
  // "local" only logs out this browser, not the customer's other devices
  await supabase.auth.signOut({ scope: "local" });

  return Response.json({ ok: true }, { status: 200 });
}
