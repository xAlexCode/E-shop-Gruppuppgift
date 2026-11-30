import sql from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

// POST /api/auth/register with { name, email, password }
// 201 and a login cookie, or 400 if Supabase says no (for example an email that already exists).
export async function POST(request: Request) {
  const { name, email, password } = await request.json();

  if (!name || !email || !password) {
    return Response.json({ error: "Fyll i namn, e-post och lösenord" }, { status: 400 });
  }

  // Confirm email is off in Supabase, so signUp also logs the customer in
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error || !data.user) {
    return Response.json({ error: "Det gick inte att skapa kontot" }, { status: 400 });
  }

  // The name is saved in our own table profiles, not in Supabase Auth
  await sql`insert into profiles (id, name) values (${data.user.id}, ${name})`;

  return Response.json({ ok: true }, { status: 201 });
}
