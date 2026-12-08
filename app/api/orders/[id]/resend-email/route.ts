import { randomUUID } from "node:crypto";
import { z } from "zod";
import sql from "@/lib/db";
import { getUser } from "@/lib/auth";
import { sendOrderConfirmation } from "@/lib/order-confirmation";

// Order ids are UUIDs; anything else is rejected before the database is asked
const orderId = z.uuid();

type Order = {
  status: string;
  sent_recently: boolean;
};

// POST /api/orders/[id]/resend-email
// Sends the confirmation of the customer's own paid order again.
// 200 sent · 400 invalid id · 401 not logged in · 404 not the customer's order
// · 409 not paid · 429 sent less than a minute ago · 503 Resend doesn't answer
export async function POST(_request: Request, ctx: RouteContext<"/api/orders/[id]/resend-email">) {
  const { id } = await ctx.params;
  const parsed = orderId.safeParse(id);

  if (!parsed.success) {
    return Response.json({ error: "Ogiltigt ordernummer" }, { status: 400 });
  }

  const user = await getUser();

  if (!user) {
    return Response.json({ error: "Logga in för att skicka mejlet igen" }, { status: 401 });
  }

  // Only the customer's own orders are found, so a guest order or someone else's gives 404.
  // The database compares the time, so the app's clock doesn't matter.
  const [order] = await sql<Order[]>`
    select status,
           coalesce(email_sent_at > now() - interval '1 minute', false) as sent_recently
    from orders
    where id = ${parsed.data} and user_id = ${user.id}
  `;

  if (!order) {
    return Response.json({ error: "Ordern finns inte" }, { status: 404 });
  }

  if (order.status !== "paid") {
    return Response.json({ error: "Ordern är inte betald" }, { status: 409 });
  }

  if (order.sent_recently) {
    return Response.json({ error: "Vänta en minut innan du skickar igen." }, { status: 429 });
  }

  try {
    // A new key for every try, so Resend sends a new email and not the old one again
    await sendOrderConfirmation(parsed.data, `resend/${parsed.data}/${randomUUID()}`);
  } catch (error) {
    console.error("Resend email failed", error);
    return Response.json({ error: "Mejlet kunde inte skickas just nu." }, { status: 503 });
  }

  return Response.json({ ok: true }, { status: 200 });
}
