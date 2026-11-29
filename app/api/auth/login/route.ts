import { createClient } from "@/lib/supabase/server";

// POST /api/auth/login med { email, password }
// 200 och en inloggningscookie, eller 401 om mejl eller lösenord är fel.
export async function POST(request: Request) {
  const { email, password } = await request.json();

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return Response.json({ error: "Fel mejl eller lösenord" }, { status: 401 });
  }

  return Response.json({ ok: true }, { status: 200 });
}
