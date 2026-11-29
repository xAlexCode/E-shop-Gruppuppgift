import sql from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

export type User = {
  id: string;
  email: string;
  name: string;
};

// Touchpoint: returnerar den inloggade kunden, eller null om ingen är inloggad.
// Används av varje sida och route som kräver inloggning.
export async function getUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return null;
  }

  // Namnet ligger i vår egen tabell profiles, inte i Supabase Auth
  const profiles = await sql`select name from profiles where id = ${data.user.id}`;

  return {
    id: data.user.id,
    email: data.user.email ?? "",
    name: profiles[0]?.name ?? "",
  };
}
