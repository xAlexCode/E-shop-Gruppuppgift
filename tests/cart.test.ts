import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

const BASE_URL = "http://localhost:3000";

describe("O1: the cart", () => {
  const name = `test-cart-${randomUUID()}`;
  let producerId: number | undefined;
  let products: {
    id: number;
    name: string;
    slug: string;
    price: number;
    vintage: number | null;
    image_url: string;
    type: string;
    stock: number;
  }[];

  beforeAll(async () => {
    const fixture = await sql.begin(async (transaction) => {
      const [producer] = await transaction<{ id: number }[]>`
        insert into producers (name, country)
        values (${name}, 'Sverige')
        returning id
      `;
      const wines = await transaction<typeof products>`
        insert into products
          (slug, name, type, producer_id, country, price, vintage, volume_ml, description, image_url, stock)
        values
          (${name + "-red"}, ${name + "-red"}, 'rott', ${producer.id}, 'Sverige', 149, 2022, 750, ${name}, '/globe.svg', 24),
          (${name + "-white"}, ${name + "-white"}, 'vitt', ${producer.id}, 'Sverige', 129, null, 750, ${name}, '/globe.svg', 24)
        returning id, name, slug, price, vintage, image_url, type, stock
      `;
      return { producerId: producer.id, wines };
    });

    producerId = fixture.producerId;
    products = fixture.wines;
  });

  afterAll(async () => {
    try {
      if (producerId !== undefined) {
        await sql`delete from products where producer_id = ${producerId}`;
        await sql`delete from producers where id = ${producerId}`;
      }
    } finally {
      await sql.end();
    }
  });

  it("returns current product details for the requested ids", async () => {
    const ids = products.map(({ id }) => id).join(",");
    const response = await fetch(`${BASE_URL}/api/products?ids=${ids}`);

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toHaveLength(2);
    expect(body).toEqual(expect.arrayContaining(products));
  });

  it("returns 400 if one of the requested ids is unknown", async () => {
    const response = await fetch(`${BASE_URL}/api/products?ids=${products[0].id},2147483647`);

    expect(response.status).toBe(400);
  });

  it("shows a cart button on wine cards", async () => {
    const response = await fetch(`${BASE_URL}/viner?land=sverige`, {
      headers: { Cookie: "age_ok=1" },
    });

    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain(products[0].name);
    expect(html).toMatch(/<button[^>]*>Lägg i varukorg<\/button>/);
  });

  it("shows the quantity selector and cart button on a wine page", async () => {
    const response = await fetch(`${BASE_URL}/viner/${products[0].slug}`, {
      headers: { Cookie: "age_ok=1" },
    });

    expect(response.status).toBe(200);
    const html = await response.text();
    const selector = html.match(/<select[^>]*>([\s\S]*?)<\/select>/)?.[1] ?? "";
    const options = [...selector.matchAll(/<option value="(\d+)"/g)].map((match) => Number(match[1]));
    expect(options).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(html).toMatch(/<button[^>]*>Lägg i varukorg<\/button>/);
  });

  it("shows the cart page and the header counter", async () => {
    const response = await fetch(`${BASE_URL}/varukorg`, {
      headers: { Cookie: "age_ok=1" },
    });

    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toMatch(/<h1[^>]*>Din varukorg<\/h1>/);
    expect(html).toContain("Antal flaskor i varukorgen");
  });
});
