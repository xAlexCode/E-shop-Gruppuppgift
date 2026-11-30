import { connection } from "next/server";
import sql from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
};

// Touchpoint: returns the logged-in customer, or null if nobody is logged in.
// Used by every page and route that requires a login.
export async function getUser(): Promise<User | null> {
  // Wait for a real request. Supabase compares the login's expiry time with
  // Date.now(), which Next.js doesn't allow while it prefetches a page.
  await connection();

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
    // Supabase Auth saves when the account was created, for every account
    createdAt: new Date(data.user.created_at),
  };
}
