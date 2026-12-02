import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

const baseUrl = "http://localhost:3000";
const testName = `test-order-history-${randomUUID()}`;
const emptyEmail = `${testName}@example.com`;
const testEmail = process.env.TEST_USER_EMAIL!;
const olderDate = "2024-01-15T12:00:00.000Z";
const newerDate = "2024-02-20T12:00:00.000Z";

type TestOrder = { id: string; order_number: number };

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

function getHistory(session = "") {
  return fetch(`${baseUrl}/konto/ordrar`, {
    headers: { Cookie: `age_ok=1${session ? `; ${session}` : ""}` },
    redirect: "manual",
  });
}

function orderLink(order: TestOrder) {
  return `href="/order/${order.id}"`;
}

function orderRow(html: string, order: TestOrder) {
  const start = html.indexOf(orderLink(order));
  expect(start).toBeGreaterThanOrEqual(0);
  return html.slice(start, html.indexOf("</a>", start));
}

describe("O4: order history", () => {
  let fixtures: {
    producerId: number;
    productIds: number[];
    older: TestOrder;
    newer: TestOrder;
    guest: TestOrder;
  } | undefined;
  let session: string;

  beforeAll(async () => {
    const login = await postAuth("login", {
      email: testEmail,
      password: process.env.TEST_USER_PASSWORD!,
    });
    expect(login.status).toBe(200);
    session = cookiesFrom(login);

    const [user] = await sql<{ id: string }[]>`
      select id from auth.users where email = ${testEmail}
    `;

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
          (${`${testName}-a`}, ${`${testName}-a`}, 'rott', ${producer.id}, 'Sverige', 100, 750, ${testName}, '/globe.svg'),
          (${`${testName}-b`}, ${`${testName}-b`}, 'rott', ${producer.id}, 'Sverige', 110, 750, ${testName}, '/globe.svg')
        returning id
      `;
      const [first, second] = products;

      const [newer, older, guest] = await transaction<TestOrder[]>`
        insert into orders
          (user_id, name, email, street, postal_code, city, payment_method, total, created_at)
        values
          (${user.id}, ${`${testName}-newer`}, ${testEmail}, 'Testgatan 1', '12345', 'Teststad', 'kort', 589, ${newerDate}),
          (${user.id}, ${`${testName}-older`}, ${testEmail}, 'Testgatan 1', '12345', 'Teststad', 'kort', 159, ${olderDate}),
          (null, ${`${testName}-guest`}, ${testEmail}, 'Testgatan 1', '12345', 'Teststad', 'kort', 169, ${newerDate})
        returning id, order_number
      `;

      await transaction`
        insert into order_items (order_id, product_id, quantity, unit_price)
        values
          (${newer.id}, ${first.id}, 2, 100),
          (${newer.id}, ${second.id}, 3, 110),
          (${older.id}, ${first.id}, 1, 100),
          (${guest.id}, ${second.id}, 1, 110)
      `;

      return { producerId: producer.id, productIds: [first.id, second.id], older, newer, guest };
    });
  }, 30_000);

  afterAll(async () => {
    try {
      await sql.begin(async (transaction) => {
        if (fixtures) {
          const { producerId, productIds, older, newer, guest } = fixtures;
          await transaction`delete from orders where id in ${transaction([older.id, newer.id, guest.id])}`;
          await transaction`delete from products where id in ${transaction(productIds)}`;
          await transaction`delete from producers where id = ${producerId}`;
        }
        await transaction`delete from auth.users where email = ${emptyEmail}`;
      });
    } finally {
      await sql.end();
    }
  });

  it("shows order details and links, newest first, alongside the account menu", async () => {
    const response = await getHistory(session);
    expect(response.status).toBe(200);
    const html = (await response.text()).replaceAll("<!-- -->", "");
    const { older, newer } = fixtures!;
    const newerRow = orderRow(html, newer);
    const olderRow = orderRow(html, older);

    expect(html.indexOf(orderLink(newer))).toBeLessThan(html.indexOf(orderLink(older)));
    expect(newerRow).toContain(`#${newer.order_number}</span>`);
    expect(newerRow).toContain("2024-02-20</time>");
    expect(newerRow).toContain("5 flaskor");
    expect(newerRow).toContain("589 kr");
    expect(olderRow).toContain(`#${older.order_number}</span>`);
    expect(olderRow).toContain("2024-01-15</time>");
    expect(olderRow).toContain("1 flaska<");
    expect(olderRow).toContain("159 kr");

    for (const href of ["/konto", "/konto/ordrar", "/favoriter", "/konto/recensioner"]) {
      expect(html).toContain(`href="${href}"`);
    }
  });

  it("excludes guest orders with the customer's email", async () => {
    const response = await getHistory(session);
    expect(response.status).toBe(200);
    const html = (await response.text()).replaceAll("<!-- -->", "");
    const { guest } = fixtures!;

    expect(html).not.toContain(orderLink(guest));
    expect(html).not.toContain(`#${guest.order_number}</span>`);
  });

  it("shows the empty state and excludes another customer's orders", async () => {
    const registration = await postAuth("register", {
      name: testName,
      email: emptyEmail,
      password: `Test-${randomUUID()}`,
    });
    expect(registration.status).toBe(201);

    const response = await getHistory(cookiesFrom(registration));
    expect(response.status).toBe(200);
    const html = (await response.text()).replaceAll("<!-- -->", "");

    expect(html).toMatch(/Du har inga ordrar än<\/p>\s*<a\b[^>]*href="\/viner"/);
    expect(html).not.toContain('href="/order/');
  }, 15_000);

  it("redirects logged-out visitors to /logga-in", async () => {
    const response = await getHistory();
    expect(response.status).toBe(200);
    const html = (await response.text()).replaceAll("<!-- -->", "");

    expect(html).toContain('http-equiv="refresh" content="1;url=/logga-in"');
    expect(html).not.toContain('href="/order/');
  });
});
