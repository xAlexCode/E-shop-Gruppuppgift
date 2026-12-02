import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

// Requires `npm run dev` to be running.
const BASE_URL = "http://localhost:3000";

// Turns the response's Set-Cookie lines into a Cookie header the next request can send
function cookiesFrom(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

describe("P6: my reviews", () => {
  // Every row the test makes is named test-…, and removed in afterAll
  const testName = `test-my-reviews-${randomUUID()}`;
  const firstSlug = `${testName}-first`;
  const secondSlug = `${testName}-second`;

  // A new test account for every run, so it starts without reviews
  const email = `${testName}@example.com`;

  let fixtures: { producerId: number; firstId: number; secondId: number; orderId: string } | undefined;
  let cookie = "";

  function myReviewsPage() {
    return fetch(`${BASE_URL}/konto/recensioner`, { headers: { Cookie: cookie } });
  }

  function postReview(productId: number, text: string) {
    return fetch(`${BASE_URL}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ productId, rating: 4, text }),
    });
  }

  beforeAll(async () => {
    // Signing up also logs the account in
    const registration = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "test-Recensent Testsson", email, password: "test-password" }),
    });
    if (registration.status !== 201) {
      throw new Error("Could not create the test account");
    }
    cookie = cookiesFrom(registration);

    const [user] = await sql<{ id: string }[]>`select id from auth.users where email = ${email}`;

    // In one transaction: if one insert fails, none of the rows are saved.
    // Two wines, and an order for the test account with both, so both can be reviewed.
    fixtures = await sql.begin(async (sql) => {
      const [producer] = await sql<{ id: number }[]>`
        insert into producers (name, country) values (${testName}, 'Sverige') returning id
      `;

      const productIds: number[] = [];
      for (const slug of [firstSlug, secondSlug]) {
        const [product] = await sql<{ id: number }[]>`
          insert into products
            (slug, name, type, producer_id, country, price, volume_ml, description, image_url)
          values (${slug}, ${slug}, 'rott', ${producer.id}, 'Sverige', 100, 750, ${slug}, '/globe.svg')
          returning id
        `;
        productIds.push(product.id);
      }

      const [order] = await sql<{ id: string }[]>`
        insert into orders (user_id, name, email, street, postal_code, city, payment_method, total)
        values (${user.id}, ${testName}, ${email}, 'Testgatan 1', '12345', 'Teststad', 'kort', 259)
        returning id
      `;
      await sql`
        insert into order_items (order_id, product_id, quantity, unit_price)
        values (${order.id}, ${productIds[0]}, 1, 100),
               (${order.id}, ${productIds[1]}, 1, 100)
      `;

      return {
        producerId: producer.id,
        firstId: productIds[0],
        secondId: productIds[1],
        orderId: order.id,
      };
    });
  });

  // Runs even when a test fails. The order goes first, because a wine on an
  // order row can't be deleted. Deleting the wines also deletes their reviews.
  afterAll(async () => {
    try {
      if (fixtures) {
        await sql`delete from orders where id = ${fixtures.orderId}`;
        await sql`delete from products where producer_id = ${fixtures.producerId}`;
        await sql`delete from producers where id = ${fixtures.producerId}`;
      }
    } finally {
      try {
        // Also runs if the deletes above fail. profiles has "on delete cascade",
        // so the profile is removed with the account.
        await sql`delete from auth.users where email = ${email}`;
      } finally {
        await sql.end();
      }
    }
  });

  it("/konto/recensioner sends a logged-out visitor to /logga-in", async () => {
    const response = await fetch(`${BASE_URL}/konto/recensioner`);
    const html = await response.text();

    // The page streams, so Next.js redirects with a meta tag instead of a 307
    expect(html).toContain('http-equiv="refresh" content="1;url=/logga-in"');
  });

  it("without reviews /konto/recensioner shows the empty state and Se alla viner", async () => {
    const response = await myReviewsPage();
    expect(response.status).toBe(200);

    const html = await response.text();
    expect(html).toContain("Du har inte recenserat något vin än");
    // Not href="/viner": the header links there on every page
    expect(html).toContain("Se alla viner");
  });

  it("shows the reviews with a link to the wine and the text, newest first", async () => {
    // The second review is saved after the first, so it is the newest
    expect((await postReview(fixtures!.firstId, `${firstSlug}-text`)).status).toBe(201);
    expect((await postReview(fixtures!.secondId, `${secondSlug}-text`)).status).toBe(201);

    const response = await myReviewsPage();
    expect(response.status).toBe(200);

    const html = await response.text();
    expect(html).toContain(`href="/viner/${firstSlug}"`);
    expect(html).toContain(`href="/viner/${secondSlug}"`);
    expect(html).toContain(`${firstSlug}-text`);
    expect(html).toContain(`${secondSlug}-text`);
    expect(html).not.toContain("Du har inte recenserat något vin än");

    // Newest first: the second wine comes before the first in the list
    expect(html.indexOf(`${secondSlug}-text`)).toBeLessThan(html.indexOf(`${firstSlug}-text`));
  });
});
