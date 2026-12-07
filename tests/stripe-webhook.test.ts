import { randomUUID } from "node:crypto";
import Stripe from "stripe";
import { afterAll, expect, it } from "vitest";
import sql from "../lib/db";

const endpoint = "http://localhost:3000/api/webhooks/stripe";
const testName = `test-stripe-webhook-${randomUUID()}`;

function event(type: string, sessionId: string, wrongSignature = false) {
  const body = JSON.stringify({
    id: `evt_${randomUUID()}`,
    type,
    data: { object: { id: sessionId, object: "checkout.session" } },
  }, null, 2);
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is required for the webhook tests");

  const signature = Stripe.webhooks.generateTestHeaderString({
    payload: body,
    secret: wrongSignature ? "wrong-test-secret" : secret,
  });
  return () => fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "stripe-signature": signature },
    body,
  });
}

function createOrder() {
  const name = `${testName}-${randomUUID()}`;
  const sessionId = `cs_test_${randomUUID()}`;
  return sql.begin(async (transaction) => {
    const [producer] = await transaction<{ id: number }[]>`
      insert into producers (name, country) values (${name}, 'Sverige') returning id
    `;
    const [wine] = await transaction<{ id: number }[]>`
      insert into products
        (slug, name, type, producer_id, country, price, volume_ml, description, image_url, stock)
      values (${name}, ${name}, 'rott', ${producer.id}, 'Sverige', 100, 750, ${name}, '/globe.svg', 5)
      returning id
    `;
    const [order] = await transaction<{ id: string }[]>`
      insert into orders (name, email, street, postal_code, city, total, stripe_session_id)
      values (${name}, 'delivered@resend.dev', 'Testgatan 1', '12345', 'Teststad', 259, ${sessionId})
      returning id
    `;
    await transaction`
      insert into order_items (order_id, product_id, quantity, unit_price)
      values (${order.id}, ${wine.id}, 2, 100)
    `;
    return sessionId;
  });
}

async function orderState(sessionId: string) {
  const [state] = await sql<{
    status: string;
    paid_at: string | null;
    email_sent_at: string | null;
    stock: number;
  }[]>`
    select o.status, o.paid_at::text, o.email_sent_at::text, p.stock
    from orders o
    join order_items oi on oi.order_id = o.id
    join products p on p.id = oi.product_id
    where o.stripe_session_id = ${sessionId}
  `;
  return state;
}

const pending = { status: "pending", paid_at: null, email_sent_at: null, stock: 5 };

afterAll(async () => {
  const fixtureNames = `${testName}-%`;
  try {
    await sql`delete from orders where name like ${fixtureNames}`;
    await sql`delete from products where slug like ${fixtureNames}`;
    await sql`delete from producers where name like ${fixtureNames}`;
  } finally {
    await sql.end();
  }
});

it("pays the order, lowers stock and sends one receipt across concurrent and repeated deliveries", async () => {
  const sessionId = await createOrder();
  const deliver = event("checkout.session.completed", sessionId);

  const responses = await Promise.all([deliver(), deliver()]);
  expect(responses.map((response) => response.status)).toEqual([200, 200]);
  const paid = await orderState(sessionId);
  expect(paid).toEqual({
    status: "paid",
    stock: 3,
    paid_at: expect.any(String),
    email_sent_at: expect.any(String),
  });

  expect((await deliver()).status).toBe(200);
  expect(await orderState(sessionId)).toEqual(paid);
}, 20_000);

it("cancels a pending order on expiry without changing stock or sending email", async () => {
  const sessionId = await createOrder();
  const deliver = event("checkout.session.expired", sessionId);

  expect((await deliver()).status).toBe(200);
  expect(await orderState(sessionId)).toEqual({ ...pending, status: "cancelled" });
}, 15_000);

it("acknowledges an unrelated signed event without changing the order", async () => {
  const sessionId = await createOrder();
  const deliver = event("checkout.session.async_payment_failed", sessionId);

  expect((await deliver()).status).toBe(200);
  expect(await orderState(sessionId)).toEqual(pending);
}, 15_000);

it("rejects a wrong signature without changing the order", async () => {
  const sessionId = await createOrder();
  const deliver = event("checkout.session.completed", sessionId, true);

  expect((await deliver()).status).toBe(400);
  expect(await orderState(sessionId)).toEqual(pending);
}, 15_000);
