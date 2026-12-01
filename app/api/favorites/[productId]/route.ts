import sql from "@/lib/db";
import { getUser } from "@/lib/auth";

// DELETE /api/favorites/[productId]
// 200 when the wine is no longer a favorite, or 401 if nobody is logged in.
export async function DELETE(_request: Request, ctx: RouteContext<"/api/favorites/[productId]">) {
  const user = await getUser();

  if (!user) {
    return Response.json({ error: "Logga in för att ta bort favoriter" }, { status: 401 });
  }

  const { productId } = await ctx.params;

  // Only the logged-in customer's own row is deleted
  await sql`
    delete from favorites
    where user_id = ${user.id} and product_id = ${Number(productId)}
  `;

  return Response.json({ ok: true }, { status: 200 });
}
