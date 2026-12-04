import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

const baseUrl = "http://localhost:3000";
const testName = `test-resend-${randomUUID()}`;
const otherEmail = `${testName}@example.com`;
// The emails go to Resend's test address, so no real person gets them
const emailTo = "delivered@resend.dev";

type TestOrders = {
  producerId: number;
  productId: number;
  paid: string;
  pending: string;
  cancelled: string;
  guest: string;
};

function cookiesFrom(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

function postAuth(action: "login" | "register", fields: Record<string, string>) {
  return fetch(`${baseUrl}/api/auth/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(fields),
  });
}

function resend(orderId: string, session = "") {
  return fetch(`${baseUrl}/api/orders/${orderId}/resend-email`, {
    method: "POST",
    headers: session ? { Cookie: session } : {},
  });
}

async function emailSentAt(orderId: string) {
  const [order] = await sql<{ email_sent_at: Date | null }[]>`
    select email_sent_at from orders where id = ${orderId}
  `;
  return order.email_sent_at;
}

describe("A7: order status and Skicka igen", () => {
  let orders: TestOrders | undefined;
  let session: string;

  beforeAll(async () => {
    const login = await postAuth("login", {
      email: process.env.TEST_USER_EMAIL!,
      password: process.env.TEST_USER_PASSWORD!,
    });
    expect(login.status).toBe(200);
    session = cookiesFrom(login);

    const [user] = await sql<{ id: string }[]>`
      select id from auth.users where email = ${process.env.TEST_USER_EMAIL!}
    `;

    orders = await sql.begin(async (transaction) => {
      const [producer] = await transaction<{ id: number }[]>`
        insert into producers (name, country) values (${testName}, 'Sverige') returning id
      `;
      const [product] = await transaction<{ id: number }[]>`
        insert into products
          (slug, name, type, producer_id, country, price, volume_ml, description, image_url)
        values
          (${testName}, ${testName}, 'rott', ${producer.id}, 'Sverige', 100, 750, ${testName}, '/globe.svg')
        returning id
      `;

      // Three orders of the test account, and one guest order
      const [paid, pending, cancelled, guest] = await transaction<{ id: string }[]>`
        insert into orders (user_id, name, email, street, postal_code, city, total, status, paid_at)
        values
          (${user.id}, ${testName}, ${emailTo}, 'Testgatan 1', '12345', 'Teststad', 259, 'paid', now()),
          (${user.id}, ${testName}, ${emailTo}, 'Testgatan 1', '12345', 'Teststad', 259, 'pending', null),
          (${user.id}, ${testName}, ${emailTo}, 'Testgatan 1', '12345', 'Teststad', 259, 'cancelled', null),
          (null, ${testName}, ${emailTo}, 'Testgatan 1', '12345', 'Teststad', 259, 'paid', now())
        returning id
      `;

      await transaction`
        insert into order_items (order_id, product_id, quantity, unit_price)
        values
          (${paid.id}, ${product.id}, 2, 100),
          (${pending.id}, ${product.id}, 2, 100),
          (${cancelled.id}, ${product.id}, 2, 100),
          (${guest.id}, ${product.id}, 2, 100)
      `;

      return {
        producerId: producer.id,
        productId: product.id,
        paid: paid.id,
        pending: pending.id,
        cancelled: cancelled.id,
        guest: guest.id,
      };
    });
  }, 30_000);

  afterAll(async () => {
    try {
      // Deleting the orders also deletes their rows (on delete cascade)
      await sql`delete from orders where name = ${testName}`;
      if (orders) {
        await sql`delete from products where id = ${orders.productId}`;
        await sql`delete from producers where id = ${orders.producerId}`;
      }
      await sql`delete from auth.users where email = ${otherEmail}`;
    } finally {
      await sql.end();
    }
  });

  it("shows each order's status, and Skicka igen only on paid orders", async () => {
    const response = await fetch(`${baseUrl}/konto/ordrar`, {
      headers: { Cookie: `age_ok=1; ${session}` },
    });
    expect(response.status).toBe(200);
    const html = (await response.text()).replaceAll("<!-- -->", "");

    // Each order's row runs from its link to the next row
    function row(orderId: string) {
      const start = html.indexOf(`href="/order/${orderId}"`);
      expect(start).toBeGreaterThanOrEqual(0);
      return html.slice(start, html.indexOf("</li>", start));
    }

    expect(row(orders!.paid)).toContain("Betald");
    expect(row(orders!.paid)).toContain("Skicka igen");
    expect(row(orders!.pending)).toContain("Väntar på betalning");
    expect(row(orders!.pending)).not.toContain("Skicka igen");
    expect(row(orders!.cancelled)).toContain("Avbruten");
    expect(row(orders!.cancelled)).not.toContain("Skicka igen");
  });

  it("sends the customer's own paid order again, then 429 within a minute", async () => {
    expect(await emailSentAt(orders!.paid)).toBeNull();

    const first = await resend(orders!.paid, session);
    expect(first.status).toBe(200);
    expect(await emailSentAt(orders!.paid)).not.toBeNull();

    const second = await resend(orders!.paid, session);
    expect(second.status).toBe(429);
  }, 15_000);

  it("responds 409 for an order that isn't paid", async () => {
    const response = await resend(orders!.pending, session);
    expect(response.status).toBe(409);
  });

  it("responds 400 for an invalid id", async () => {
    const response = await resend("not-a-uuid", session);
    expect(response.status).toBe(400);
  });

  it("responds 404 for a guest order and for someone else's order", async () => {
    const guest = await resend(orders!.guest, session);
    expect(guest.status).toBe(404);

    const registration = await postAuth("register", {
      name: testName,
      email: otherEmail,
      password: `Test-${randomUUID()}`,
    });
    expect(registration.status).toBe(201);

    const someoneElse = await resend(orders!.paid, cookiesFrom(registration));
    expect(someoneElse.status).toBe(404);
  }, 15_000);

  it("responds 401 without a login", async () => {
    const response = await resend(orders!.paid);
    expect(response.status).toBe(401);
  });
});
