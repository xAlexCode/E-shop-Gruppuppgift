import sql from "@/lib/db";
import { getUser } from "@/lib/auth";

// POST /api/favorites with { productId }
// 201 when the wine is saved as a favorite, or 401 if nobody is logged in.
export async function POST(request: Request) {
  const user = await getUser();

  if (!user) {
    return Response.json({ error: "Logga in för att spara favoriter" }, { status: 401 });
  }

  const { productId } = await request.json();

  // The primary key is user_id + product_id. If the wine already is a favorite,
  // "on conflict do nothing" skips the insert, so there is still only one row.
  await sql`
    insert into favorites (user_id, product_id)
    values (${user.id}, ${productId})
    on conflict do nothing
  `;

  return Response.json({ ok: true }, { status: 201 });
}
