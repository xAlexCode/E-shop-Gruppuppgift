import sql from "@/lib/db";
import { getUser } from "@/lib/auth";

// The ids of the logged-in customer's favorite wines, or an empty list
// if nobody is logged in. Used by the pages that show a heart.
export async function getFavoriteIds(): Promise<number[]> {
  const user = await getUser();

  if (!user) {
    return [];
  }

  const favorites = await sql<{ product_id: number }[]>`
    select product_id from favorites where user_id = ${user.id}
  `;

  return favorites.map((favorite) => favorite.product_id);
}
