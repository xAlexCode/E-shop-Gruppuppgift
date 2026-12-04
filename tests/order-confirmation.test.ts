import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

const baseUrl = process.env.ORDER_CONFIRMATION_TEST_URL ?? "http://localhost:3000";
const ageCookie = "age_ok=1";
const guestMessage = "Skapa ett konto nästa gång, så sparas dina ordrar och favoriter.";

function sessionCookie(response: Response) {
  const cookies = response.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);
  expect(cookies.length).toBeGreaterThan(0);
  return [ageCookie, ...cookies].join("; ");
}

function openOrder(id: string, cookie = ageCookie) {
  return fetch(`${baseUrl}/order/${id}`, {
    headers: { Cookie: cookie },
    redirect: "manual",
  });
}

describe("O3: Order confirmation", () => {
  const testName = `test-order-confirmation-${randomUUID()}`;
  const otherEmail = `${testName}@example.com`;
  const wineName = `${testName}-wine`;
  const street = "Testgatan 14";
  let ownerCookie: string;
  let otherCookie: string;
  let fixtures: {
    producerId: number;
    productId: number;
    guest: { id: string; order_number: number };
    account: { id: string; order_number: number };
    cancelled: { id: string; order_number: number };
  } | undefined;

  beforeAll(async () => {
    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.TEST_USER_EMAIL,
        password: process.env.TEST_USER_PASSWORD,
      }),
    });
    expect(login.status).toBe(200);
    ownerCookie = sessionCookie(login);

    const registration = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: testName, email: otherEmail, password: randomUUID() }),
    });
    expect(registration.status).toBe(201);
    otherCookie = sessionCookie(registration);

    fixtures = await sql.begin(async (transaction) => {
      const [owner] = await transaction<{ id: string }[]>`
        select id from auth.users where email = ${process.env.TEST_USER_EMAIL!}
      `;
      const [producer] = await transaction<{ id: number }[]>`
        insert into producers (name, country) values (${testName}, 'Sverige')
        returning id
      `;
      const [product] = await transaction<{ id: number }[]>`
        insert into products
          (slug, name, type, producer_id, country, price, volume_ml, description, image_url)
        values (${wineName}, ${wineName}, 'rott', ${producer.id}, 'Sverige', 199, 750, ${testName}, '/globe.svg')
        returning id
      `;
      const [guest, account, cancelled] = await transaction<{ id: string; order_number: number }[]>`
        insert into orders
          (user_id, name, email, street, postal_code, city, shipping, total, created_at, status)
        values
          (null, ${testName}, ${otherEmail}, ${street}, '12345', 'Teststad', 69, 367, '2026-10-14 12:00Z', 'paid'),
          (${owner.id}, ${testName}, ${otherEmail}, ${street}, '12345', 'Teststad', 69, 367, '2026-10-14 12:00Z', 'pending'),
          (null, ${testName}, ${otherEmail}, ${street}, '12345', 'Teststad', 69, 367, '2026-10-14 12:00Z', 'cancelled')
        returning id, order_number
      `;
      await transaction`
        insert into order_items (order_id, product_id, quantity, unit_price)
        values (${guest.id}, ${product.id}, 2, 149),
               (${account.id}, ${product.id}, 2, 149),
               (${cancelled.id}, ${product.id}, 2, 149)
      `;
      return { producerId: producer.id, productId: product.id, guest, account, cancelled };
    });
  }, 30_000);

  afterAll(async () => {
    try {
      await sql.begin(async (transaction) => {
        if (fixtures) {
          await transaction`delete from orders where id in (${fixtures.guest.id}, ${fixtures.account.id}, ${fixtures.cancelled.id})`;
          await transaction`delete from products where id = ${fixtures.productId}`;
          await transaction`delete from producers where id = ${fixtures.producerId}`;
        }
        await transaction`delete from auth.users where email = ${otherEmail}`;
      });
    } finally {
      await sql.end();
    }
  });

  it("shows a paid guest order in the browser that placed it, using saved prices", async () => {
    const { guest } = fixtures!;
    const guestCookie = `guest_order=${guest.id}`;
    for (const cookie of [`${ageCookie}; ${guestCookie}`, `${otherCookie}; ${guestCookie}`]) {
      const response = await openOrder(guest.id, cookie);
      expect(response.status).toBe(200);
      const html = (await response.text()).replaceAll("<!-- -->", "");
      expect(html).toContain("Tack för din beställning!");
      expect(html).toContain("Betald");
      expect(html).toContain(`#${guest.order_number}`);
      expect(html).toContain("<time>2026-10-14</time>");
      expect(html).toContain(wineName);
      expect(html).toContain("2 st · 149 kr/st");
      expect(html).toContain("<dt>Frakt</dt><dd>69 kr</dd>");
      expect(html).toContain("<dt>Totalt</dt><dd>367 kr</dd>");
      expect(html).toContain(`${street}<br/>12345 Teststad`);
      expect(html).toContain(guestMessage);
      expect(html).toMatch(/<a[^>]*href="\/registrera"[^>]*>Skapa konto<\/a>/);
    }
  });

  it("shows the pending account order to its owner", async () => {
    const { account } = fixtures!;
    const response = await openOrder(account.id, ownerCookie);
    expect(response.status).toBe(200);
    const html = (await response.text()).replaceAll("<!-- -->", "");
    expect(html).toContain("Väntar på betalning. Ladda om sidan om en liten stund.");
    expect(html).toMatch(new RegExp(`<a[^>]*href="/order/${account.id}"[^>]*>Uppdatera</a>`));
    expect(html).toContain(`#${account.order_number}`);
    expect(html).toContain(wineName);
    expect(html).not.toContain(guestMessage);
  });

  it("shows a cancelled guest order with a link back to the cart", async () => {
    const { cancelled } = fixtures!;
    const response = await openOrder(cancelled.id, `${ageCookie}; guest_order=${cancelled.id}`);
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain("Betalningen avbröts");
    expect(html).toMatch(/<a[^>]*href="\/varukorg"[^>]*>Till varukorgen<\/a>/);
  });

  it("leaves all three statuses unchanged after opening the orders", async () => {
    const { guest, account, cancelled } = fixtures!;
    const orders = [
      { id: guest.id, cookie: `${ageCookie}; guest_order=${guest.id}`, status: "paid" },
      { id: account.id, cookie: ownerCookie, status: "pending" },
      { id: cancelled.id, cookie: `${ageCookie}; guest_order=${cancelled.id}`, status: "cancelled" },
    ];

    for (const { id, cookie, status } of orders) {
      const response = await openOrder(id, cookie);
      expect(response.status).toBe(200);
      await response.text();
      const [order] = await sql<{ status: string }[]>`select status from orders where id = ${id}`;
      expect(order.status).toBe(status);
    }
  });

  it("returns an actual 404 without exposing the account order to others", async () => {
    const { account } = fixtures!;
    for (const cookie of ["", ageCookie, otherCookie]) {
      const response = await openOrder(account.id, cookie);
      expect(response.status).toBe(404);
      expect(await response.text()).toBe("Ordern hittades inte");
    }
  });

  it("returns the same 404 for an unknown or malformed order ID", async () => {
    for (const id of [randomUUID(), "ogiltigt.jpg"]) {
      const response = await openOrder(id);
      expect(response.status).toBe(404);
      expect(await response.text()).toBe("Ordern hittades inte");
    }
  });
});
