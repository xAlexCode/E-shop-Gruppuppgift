import sql from "@/lib/db";
import { getUser } from "@/lib/auth";
import { hasPurchased } from "@/lib/orders";

// POST /api/reviews with { productId, rating, text? }
// 201 when the review is saved, 400 if the rating or text is wrong,
// 401 if nobody is logged in, 403 if the customer hasn't bought the wine,
// and 409 if the customer has already reviewed it.
export async function POST(request: Request) {
  const user = await getUser();

  if (!user) {
    return Response.json({ error: "Logga in för att skriva ett omdöme" }, { status: 401 });
  }

  // A body that isn't JSON becomes null instead of crashing the route
  const body = await request.json().catch(() => null);
  const productId = body?.productId;
  const rating = body?.rating;
  const text = body?.text;

  // Without a whole number as id, the SQL query below would crash
  if (!Number.isInteger(productId) || productId < 1) {
    return Response.json({ error: "Ogiltigt vin" }, { status: 400 });
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ error: "Välj ett betyg från 1 till 5" }, { status: 400 });
  }

  // The text is optional, but if it is sent it must be text of at most 1,000 characters
  if (text !== undefined && text !== null && (typeof text !== "string" || text.length > 1000)) {
    return Response.json({ error: "Texten får vara högst 1 000 tecken" }, { status: 400 });
  }

  if (!(await hasPurchased(user.id, productId))) {
    return Response.json({ error: "Köp vinet för att kunna recensera det." }, { status: 403 });
  }

  // Empty text is saved as no text
  const savedText = typeof text === "string" && text.trim() !== "" ? text.trim() : null;

  // reviews is unique on user_id + product_id. If the customer already has a
  // review of the wine, "on conflict do nothing" skips the insert and no row comes back.
  const rows = await sql<{ id: number }[]>`
    insert into reviews (user_id, product_id, rating, text)
    values (${user.id}, ${productId}, ${rating}, ${savedText})
    on conflict (user_id, product_id) do nothing
    returning id
  `;

  if (rows.length === 0) {
    return Response.json({ error: "Du har redan recenserat det här vinet." }, { status: 409 });
  }

  return Response.json({ id: rows[0].id }, { status: 201 });
}
