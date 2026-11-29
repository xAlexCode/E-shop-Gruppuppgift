import { createClient } from "@/lib/supabase/server";

// POST /api/auth/logout: tar bort inloggningscookien och svarar 200.
export async function POST() {
  const supabase = await createClient();
  // "local" loggar bara ut den här webbläsaren, inte kundens andra enheter
  await supabase.auth.signOut({ scope: "local" });

  return Response.json({ ok: true }, { status: 200 });
}
