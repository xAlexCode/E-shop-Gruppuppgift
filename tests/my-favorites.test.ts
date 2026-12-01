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

describe("A5: my favorites", () => {
  // Every row the test makes is named test-…, and removed in afterAll.
  // A new account, so it is sure to start without favorites.
  const testName = `test-my-favorites-${randomUUID()}`;
  const email = `${testName}@example.com`;
  let producerId: number | undefined;
  let productId = 0;
  let cookie = "";

  function favoritesPage() {
    return fetch(`${BASE_URL}/favoriter`, { headers: { Cookie: cookie } });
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

    const register = await fetch(`${BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "test-Kund", email, password: "test-password" }),
    });
    cookie = cookiesFrom(register);
  });

  // Runs even when a test fails. Deleting the account and the wine also deletes the favorites.
  afterAll(async () => {
    try {
      await sql`delete from auth.users where email = ${email}`;
      if (producerId) {
        await sql`delete from products where producer_id = ${producerId}`;
        await sql`delete from producers where id = ${producerId}`;
      }
    } finally {
      await sql.end();
    }
  });

  it("/favoriter sends a logged-out visitor to /logga-in", async () => {
    const response = await fetch(`${BASE_URL}/favoriter`);
    const html = await response.text();

    // The page streams, so Next.js redirects with a meta tag instead of a 307
    expect(html).toContain('http-equiv="refresh" content="1;url=/logga-in"');
  });

  it("without favorites /favoriter shows the empty state and the link to /viner", async () => {
    const response = await favoritesPage();
    expect(response.status).toBe(200);

    const html = await response.text();
    expect(html).toContain("Dina framtida favoriter väntar.");
    expect(html).toContain("Hitta en favorit");
    expect(html).toContain('href="/viner"');
  });

  it("a saved favorite is shown on /favoriter", async () => {
    const save = await fetch(`${BASE_URL}/api/favorites`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ productId }),
    });
    expect(save.status).toBe(201);

    const html = await (await favoritesPage()).text();
    expect(html).toContain(testName);
    expect(html).not.toContain("Dina framtida favoriter väntar.");
  });

  it("a removed favorite is gone from /favoriter", async () => {
    const remove = await fetch(`${BASE_URL}/api/favorites/${productId}`, {
      method: "DELETE",
      headers: { Cookie: cookie },
    });
    expect(remove.status).toBe(200);

    const html = await (await favoritesPage()).text();
    expect(html).not.toContain(testName);
  });
});
