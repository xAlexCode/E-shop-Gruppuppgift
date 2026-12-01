import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

const baseUrl = "http://localhost:3000";
const ageCookie = "age_ok=1";

async function login() {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.TEST_USER_EMAIL,
      password: process.env.TEST_USER_PASSWORD,
    }),
  });
  expect(response.status).toBe(200);
  return [ageCookie, ...response.headers.getSetCookie().map((cookie) => cookie.split(";")[0])]
    .join("; ");
}

function placeOrder(body: object, cookie = ageCookie) {
  return fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify(body),
  });
}

describe("O2: Checkout", () => {
  const testName = `test-checkout-${randomUUID()}`;
  let fixtures: { producerId: number; productIds: number[] } | undefined;

  beforeAll(async () => {
    fixtures = await sql.begin(async (transaction) => {
      const [producer] = await transaction<{ id: number }[]>`
        insert into producers (name, country)
        values (${testName}, 'Sverige')
        returning id
      `;
      const products = await transaction<{ id: number }[]>`
        insert into products
          (slug, name, type, producer_id, country, price, volume_ml, description, image_url)
        values
          (${testName + "-red"}, ${testName + "-red"}, 'rott', ${producer.id}, 'Sverige', 149, 750, ${testName}, '/globe.svg'),
          (${testName + "-white"}, ${testName + "-white"}, 'vitt', ${producer.id}, 'Sverige', 129, 750, ${testName}, '/globe.svg')
        returning id
      `;
      return { producerId: producer.id, productIds: products.map(({ id }) => id) };
    });
  });

  afterAll(async () => {
    try {
      if (fixtures) {
        const { producerId, productIds } = fixtures;
        await sql.begin(async (transaction) => {
          await transaction`delete from orders where name like ${testName + "-%"}`;
          await transaction`delete from products where id in ${transaction(productIds)}`;
          await transaction`delete from producers where id = ${producerId}`;
        });
      }
    } finally {
      await sql.end();
    }
  });

  function order(suffix: string) {
    return {
      items: [
        { productId: fixtures!.productIds[0], quantity: 2, price: 1 },
        { productId: fixtures!.productIds[1], quantity: 3, price: 1 },
      ],
      name: `${testName}-${suffix}`,
      email: `${testName}@example.com`,
      street: "Testgatan 1",
      postalCode: "12345",
      city: "Teststad",
      paymentMethod: "kort",
      ageConfirmed: true,
      total: 5,
    };
  }

  it("shows Kassan and the guest choices to a guest", async () => {
    const response = await fetch(`${baseUrl}/kassa`, { headers: { Cookie: ageCookie } });

    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toMatch(/<h1[^>]*>Kassan<\/h1>/);
    expect(html).toContain("Fortsätt som gäst");
    expect(html).toMatch(/<a[^>]*href="\/logga-in"[^>]*>Logga in<\/a>/);
  });

  it("hides the checkout guest choices for a logged-in customer", async () => {
    const response = await fetch(`${baseUrl}/kassa`, { headers: { Cookie: await login() } });

    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).not.toContain('aria-label="Kundval"');
    expect(html).not.toContain("Fortsätt som gäst");
  });

  it("returns 201 and saves a guest order at database prices plus shipping", async () => {
    const payload = order("guest");
    const response = await placeOrder(payload);

    expect(response.status).toBe(201);
    const { id } = await response.json();
    expect(id).toMatch(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);

    const [saved] = await sql`select * from orders where id = ${id} and name = ${payload.name}`;
    expect(saved).toMatchObject({
      user_id: null,
      email: payload.email,
      street: payload.street,
      postal_code: payload.postalCode,
      city: payload.city,
      payment_method: "kort",
      status: "mottagen",
      shipping: 59,
      total: 2 * 149 + 3 * 129 + 59,
    });

    const rows = await sql`
      select product_id, quantity, unit_price from order_items where order_id = ${id}
    `;
    expect([...rows]).toEqual(expect.arrayContaining([
      { product_id: fixtures!.productIds[0], quantity: 2, unit_price: 149 },
      { product_id: fixtures!.productIds[1], quantity: 3, unit_price: 129 },
    ]));
    expect(rows).toHaveLength(2);
  });

  it("links an order to the account from the session", async () => {
    const payload = { ...order("account"), paymentMethod: "swish" };
    const response = await placeOrder(payload, await login());

    expect(response.status).toBe(201);
    const { id } = await response.json();
    const [saved] = await sql`
      select orders.user_id, auth.users.email as account_email, orders.payment_method
      from orders join auth.users on auth.users.id = orders.user_id
      where orders.id = ${id} and orders.name = ${payload.name}
    `;
    expect(saved).toMatchObject({
      account_email: process.env.TEST_USER_EMAIL,
      payment_method: "swish",
    });
  });

  it.each([undefined, false])("returns 400 without age confirmation (%s)", async (ageConfirmed) => {
    const payload = { ...order(`age-${ageConfirmed}`), ageConfirmed };
    const response = await placeOrder(payload);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Du måste bekräfta att du är minst 20 år." });
    const orders = await sql`select id from orders where name = ${payload.name}`;
    expect(orders).toHaveLength(0);
  });
});
