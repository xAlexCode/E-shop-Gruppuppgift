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

function saveFavorite(productId: number, cookie = "") {
  return fetch(`${BASE_URL}/api/favorites`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify({ productId }),
  });
}

describe("A4: save favorites", () => {
  // Every row the test makes is named test-…, and removed in afterAll
  const testName = `test-favorites-${randomUUID()}`;
  let producerId: number | undefined;
  let productId = 0;
  let cookie = "";

  // The test customer's favorite rows for the test wine
  async function countFavorites() {
    const [row] = await sql<{ count: number }[]>`
      select count(*)::int as count from favorites where product_id = ${productId}
    `;
    return row.count;
  }

  beforeAll(async () => {
    const [producer] = await sql<{ id: number }[]>`
      insert into producers (name, country) values (${testName}, 'Sverige') returning id
    `;
    producerId = producer.id;

    const [product] = await sql<{ id: number }[]>`
      insert into products
        (slug, name, type, producer_id, country, price, volume_ml, description, image_url)
      values (${testName}, ${testName}, 'rott', ${producer.id}, 'Sverige', 100, 750, ${testName}, '/globe.svg')
      returning id
    `;
    productId = product.id;

    const login = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.TEST_USER_EMAIL,
        password: process.env.TEST_USER_PASSWORD,
      }),
    });
    cookie = cookiesFrom(login);
  });

  // Runs even when a test fails. Deleting the wine also deletes its favorites.
  afterAll(async () => {
    try {
      if (producerId) {
        await sql`delete from products where producer_id = ${producerId}`;
        await sql`delete from producers where id = ${producerId}`;
      }
    } finally {
      await sql.end();
    }
  });

  it("POST /api/favorites without a login responds 401", async () => {
    const response = await saveFavorite(productId);
    expect(response.status).toBe(401);
    expect(await countFavorites()).toBe(0);
  });

  it("POST /api/favorites responds 201, and the product page shows a filled-in heart", async () => {
    const response = await saveFavorite(productId, cookie);
    expect(response.status).toBe(201);
    expect(await countFavorites()).toBe(1);

    const page = await fetch(`${BASE_URL}/viner/${testName}`, { headers: { Cookie: cookie } });
    expect(await page.text()).toContain('aria-pressed="true"');
  });

  it("saving the same wine twice still gives only one favorite", async () => {
    const response = await saveFavorite(productId, cookie);
    expect(response.status).toBe(201);
    expect(await countFavorites()).toBe(1);
  });

  it("DELETE /api/favorites/[productId] responds 200, and the favorite is gone", async () => {
    const response = await fetch(`${BASE_URL}/api/favorites/${productId}`, {
      method: "DELETE",
      headers: { Cookie: cookie },
    });
    expect(response.status).toBe(200);
    expect(await countFavorites()).toBe(0);
  });
});
