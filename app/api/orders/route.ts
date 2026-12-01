import { getUser } from "@/lib/auth";
import sql from "@/lib/db";

const shipping = 59;

function badRequest(error: string) {
  return Response.json({ error }, { status: 400 });
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return badRequest("Beställningen kunde inte läsas.");
  }

  const { items, name, email, street, postalCode, city, paymentMethod, ageConfirmed } = body;
  if (ageConfirmed !== true) {
    return badRequest("Du måste bekräfta att du är minst 20 år.");
  }
  if (![name, email, street, postalCode, city].every(isText)) {
    return badRequest("Fyll i alla kontakt- och adressuppgifter.");
  }
  if (!/^[^\s@]+@[^\s@]+$/.test(email.trim())) {
    return badRequest("Ange en giltig e-postadress.");
  }
  if (!/^[0-9]{5}$/.test(postalCode.trim())) {
    return badRequest("Postnumret ska ha fem siffror.");
  }
  if (paymentMethod !== "kort" && paymentMethod !== "faktura" && paymentMethod !== "swish") {
    return badRequest("Välj ett betalningsalternativ.");
  }
  if (!Array.isArray(items) || items.length === 0) {
    return badRequest("Din varukorg är tom.");
  }

  const quantities = new Map<number, number>();
  for (const item of items) {
    const productId = item?.productId;
    const quantity = item?.quantity;
    if (!Number.isInteger(productId) || productId < 1 || productId > 2147483647) {
      return badRequest("Ogiltigt produkt-id.");
    }
    const totalQuantity = (quantities.get(productId) ?? 0) + quantity;
    if (!Number.isInteger(quantity) || quantity < 1 || totalQuantity > 12) {
      return badRequest("Välj mellan 1 och 12 flaskor per vin.");
    }
    quantities.set(productId, totalQuantity);
  }

  const user = await getUser();
  const id = await sql.begin(async (transaction) => {
    const products = await transaction<{ id: number; price: number }[]>`
      select id, price from products where id in ${transaction([...quantities.keys()])}
    `;
    if (products.length !== quantities.size) return null;

    const total = products.reduce(
      (sum, product) => sum + product.price * quantities.get(product.id)!,
      shipping,
    );
    const [order] = await transaction<{ id: string }[]>`
      insert into orders (user_id, name, email, street, postal_code, city, payment_method, shipping, total)
      values (
        ${user?.id ?? null}, ${name.trim()}, ${email.trim()}, ${street.trim()}, ${postalCode.trim()},
        ${city.trim()}, ${paymentMethod}, ${shipping}, ${total}
      )
      returning id
    `;

    for (const product of products) {
      await transaction`
        insert into order_items (order_id, product_id, quantity, unit_price)
        values (${order.id}, ${product.id}, ${quantities.get(product.id)!}, ${product.price})
      `;
    }
    return order.id;
  });

  if (!id) return badRequest("Ett vin i varukorgen finns inte längre.");
  return Response.json({ id }, { status: 201 });
}
