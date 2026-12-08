import { z } from "zod";
import { getUser } from "@/lib/auth";
import sql from "@/lib/db";
import { setGuestOrderCookie } from "@/lib/guest-order";
import { checkStock } from "@/lib/stock";
import { createCheckout } from "@/lib/integrations/payment";

const shipping = 59;
const quantityError = "Välj mellan 1 och 12 flaskor per vin.";
const contactError = "Fyll i alla kontakt- och adressuppgifter.";
const requiredText = z.string({ error: contactError }).trim().min(1, contactError);
const orderSchema = z.object({
  ageConfirmed: z.literal(true, { error: "Du måste bekräfta att du är minst 20 år." }),
  name: requiredText,
  email: requiredText.pipe(z.email({ error: "Ange en giltig e-postadress." })),
  street: requiredText,
  postalCode: requiredText.regex(/^[0-9]{5}$/, "Postnumret ska ha fem siffror."),
  city: requiredText,
  items: z.array(z.object({
    productId: z.number({ error: "Ogiltigt produkt-id." }).int().min(1).max(2147483647),
    quantity: z.number({ error: quantityError }).int(quantityError).min(1, quantityError).max(12, quantityError),
  }), { error: "Din varukorg är tom." }).min(1, "Din varukorg är tom."),
});

function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return badRequest("Beställningen kunde inte läsas.");
  }

  const user = await getUser();
  const result = orderSchema.safeParse(user ? { ...body, name: user.name, email: user.email } : body);
  if (!result.success) return badRequest(result.error.issues[0].message);

  const { items, name, email, street, postalCode, city } = result.data;
  const quantities = new Map<number, number>();
  for (const { productId, quantity } of items) {
    const totalQuantity = (quantities.get(productId) ?? 0) + quantity;
    if (totalQuantity > 12) return badRequest(quantityError);
    quantities.set(productId, totalQuantity);
  }

  const cart = Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
  const shortage = await checkStock(cart);
  if (shortage) {
    return Response.json(
      { error: `Det finns bara ${shortage.stock} kvar av ${shortage.name}.` },
      { status: 409 },
    );
  }

  const order = await sql.begin(async (transaction) => {
    const products = await transaction<{ id: number; name: string; price: number }[]>`
      select id, name, price from products where id in ${transaction([...quantities.keys()])}
    `;
    if (products.length !== quantities.size) return null;

    const rows = products.map((product) => ({
      productId: product.id,
      name: product.name,
      quantity: quantities.get(product.id)!,
      unitPrice: product.price,
    }));
    const total = rows.reduce((sum, row) => sum + row.unitPrice * row.quantity, shipping);
    const [saved] = await transaction<{ id: string }[]>`
      insert into orders (user_id, name, email, street, postal_code, city, shipping, total)
      values (
        ${user?.id ?? null}, ${name}, ${email}, ${street}, ${postalCode},
        ${city}, ${shipping}, ${total}
      )
      returning id
    `;

    for (const row of rows) {
      await transaction`
        insert into order_items (order_id, product_id, quantity, unit_price)
        values (${saved.id}, ${row.productId}, ${row.quantity}, ${row.unitPrice})
      `;
    }
    return { id: saved.id, email, shipping, items: rows };
  });

  if (!order) return badRequest("Ett vin i varukorgen finns inte längre.");

  let session;
  try {
    session = await createCheckout(order);
  } catch {
    await sql`delete from orders where id = ${order.id}`;
    return Response.json(
      { error: "Betalningen är inte tillgänglig just nu. Försök igen om en stund." },
      { status: 503 },
    );
  }

  await sql`update orders set stripe_session_id = ${session.id} where id = ${order.id}`;
  if (!user) await setGuestOrderCookie(order.id);
  return Response.json({ url: session.url }, { status: 201 });
}
