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

function postReview(body: object, cookie = "") {
  return fetch(`${BASE_URL}/api/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify(body),
  });
}

describe("P5: review a wine", () => {
  // Every row the test makes is named test-…, and removed in afterAll
  const testName = `test-reviews-${randomUUID()}`;
  const boughtSlug = `${testName}-bought`;
  const unboughtSlug = `${testName}-unbought`;
  const reviewText = `${testName}-text`;

  // A new test account for every run, with a name, so the page has a first name to show.
  // The shared test account has no profile, and so no name.
  const email = `${testName}@example.com`;
  const firstName = "test-Recensent";

  let fixtures: { producerId: number; boughtId: number; unboughtId: number; orderId: string } | undefined;
  let cookie = "";

  beforeAll(async () => {
    // Signing up also logs the account in
    const registration = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: `${firstName} Testsson`, email, password: "test-password" }),
    });
    if (registration.status !== 201) {
      throw new Error("Could not create the test account");
    }
    cookie = cookiesFrom(registration);

    const [user] = await sql<{ id: string }[]>`select id from auth.users where email = ${email}`;

    // In one transaction: if one insert fails, none of the rows are saved.
    // Two wines, and an order for the test account with only the first one.
    fixtures = await sql.begin(async (sql) => {
      const [producer] = await sql<{ id: number }[]>`
        insert into producers (name, country) values (${testName}, 'Sverige') returning id
      `;

      const productIds: number[] = [];
      for (const slug of [boughtSlug, unboughtSlug]) {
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
        values (${user.id}, ${testName}, ${email}, 'Testgatan 1', '12345', 'Teststad', 'kort', 159)
        returning id
      `;
      await sql`
        insert into order_items (order_id, product_id, quantity, unit_price)
        values (${order.id}, ${productIds[0]}, 1, 100)
      `;

      return {
        producerId: producer.id,
        boughtId: productIds[0],
        unboughtId: productIds[1],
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

  it("POST /api/reviews without a login responds 401", async () => {
    const response = await postReview({ productId: fixtures!.boughtId, rating: 4 });
    expect(response.status).toBe(401);
  });

  it("POST /api/reviews for a wine the customer hasn't bought responds 403", async () => {
    const response = await postReview({ productId: fixtures!.unboughtId, rating: 4 }, cookie);
    expect(response.status).toBe(403);
  });

  it("POST /api/reviews responds 201, and the product page shows the review with the first name", async () => {
    const response = await postReview(
      { productId: fixtures!.boughtId, rating: 4, text: reviewText },
      cookie,
    );
    expect(response.status).toBe(201);

    const page = await fetch(`${BASE_URL}/viner/${boughtSlug}`, { headers: { Cookie: cookie } });
    const html = await page.text();
    expect(html).toContain(reviewText);
    expect(html).toContain(firstName);
    // Only the first name, not the whole name
    expect(html).not.toContain(`${firstName} Testsson`);
    expect(html).toContain("Du har redan recenserat det här vinet.");
  });

  it("a second review of the same wine responds 409", async () => {
    const response = await postReview({ productId: fixtures!.boughtId, rating: 5 }, cookie);
    expect(response.status).toBe(409);
  });
});
