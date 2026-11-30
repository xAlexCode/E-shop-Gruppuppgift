import sql from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

export type User = {
  id: string;
  email: string;
  name: string;
};

// Touchpoint: returns the logged-in customer, or null if nobody is logged in.
// Used by every page and route that requires a login.
export async function getUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return null;
  }

  // The name is in our own table profiles, not in Supabase Auth
  const profiles = await sql`select name from profiles where id = ${data.user.id}`;

  return {
    id: data.user.id,
    email: data.user.email ?? "",
    name: profiles[0]?.name ?? "",
  };
}
