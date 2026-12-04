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

describe("24: Pay with Stripe", () => {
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
          (slug, name, type, producer_id, country, price, volume_ml, description, image_url, stock)
        values
          (${testName + "-red"}, ${testName + "-red"}, 'rott', ${producer.id}, 'Sverige', 149, 750, ${testName}, '/globe.svg', 5),
          (${testName + "-white"}, ${testName + "-white"}, 'vitt', ${producer.id}, 'Sverige', 129, 750, ${testName}, '/globe.svg', 5)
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
          await transaction`delete from orders where street = ${testName}`;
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
      street: testName,
      postalCode: "12345",
      city: "Teststad",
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
    const { url } = await response.json();
    expect(url).toMatch(/^https:\/\/checkout\.stripe\.com\//);
    const [saved] = await sql`select * from orders where street = ${testName} and name = ${payload.name}`;
    expect(saved.stripe_session_id).toMatch(/^cs_test_/);

    const cookie = response.headers.getSetCookie().find((value) => value.startsWith("guest_order="));
    expect(cookie).toContain(`guest_order=${saved.id}`);
    expect(cookie).toMatch(/; HttpOnly/i);
    expect(cookie).toMatch(/; SameSite=Lax/i);
    expect(cookie).toMatch(/; Max-Age=3600/i);
    expect(saved).toMatchObject({
      user_id: null,
      email: payload.email,
      street: payload.street,
      postal_code: payload.postalCode,
      city: payload.city,
      status: "pending",
      shipping: 59,
      total: 2 * 149 + 3 * 129 + 59,
    });

    const rows = await sql`
      select product_id, quantity, unit_price from order_items where order_id = ${saved.id}
    `;
    expect([...rows]).toEqual(expect.arrayContaining([
      { product_id: fixtures!.productIds[0], quantity: 2, unit_price: 149 },
      { product_id: fixtures!.productIds[1], quantity: 3, unit_price: 129 },
    ]));
    expect(rows).toHaveLength(2);
  });

  it("links an order to the account from the session", async () => {
    const payload = order("account");
    const response = await placeOrder(payload, await login());

    expect(response.status).toBe(201);
    expect(response.headers.getSetCookie().some((cookie) => cookie.startsWith("guest_order="))).toBe(false);
    const [account] = await sql`
      select auth.users.id, auth.users.email, profiles.name
      from auth.users join profiles on profiles.id = auth.users.id
      where auth.users.email = ${process.env.TEST_USER_EMAIL!}
    `;
    const [saved] = await sql`
      select user_id, name, email from orders where street = ${testName} and user_id = ${account.id}
    `;
    expect(saved).toMatchObject({ user_id: account.id, name: account.name, email: account.email });
  });

  it("returns 409 when the combined quantity exceeds stock", async () => {
    const payload = order("stock");
    const productId = fixtures!.productIds[0];
    const response = await placeOrder({
      ...payload,
      items: [{ productId, quantity: 3 }, { productId, quantity: 3 }],
    });
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: `Det finns bara 5 kvar av ${testName}-red.` });
    expect(await sql`select id from orders where name = ${payload.name}`).toHaveLength(0);
  });

  it.each([
    { productId: 2147483647, quantity: 1 },
    { productId: 1, quantity: 13 },
  ])("returns 400 for an unknown product or an invalid quantity (%j)", async (item) => {
    const response = await placeOrder({ ...order("invalid-item"), items: [item] });
    expect(response.status).toBe(400);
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
