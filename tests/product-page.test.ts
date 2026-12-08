import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

// Requires `npm run dev` to be running.
const BASE_URL = "http://localhost:3000";

async function getWinePage(slug: string) {
  const response = await fetch(`${BASE_URL}/viner/${slug}`);
  const html = await response.text();
  return { response, html };
}

describe("P3: see a wine", () => {
  // Every row the test makes is named test-…, and removed in afterAll
  const testName = `test-product-page-${randomUUID()}`;
  const emptySlug = `${testName}-empty`;
  const reviewedSlug = `${testName}-reviewed`;
  let producerId: number | undefined;

  beforeAll(async () => {
    const [user] = await sql<{ id: string }[]>`
      select id from auth.users where email = ${process.env.TEST_USER_EMAIL ?? ""}
    `;
    if (!user) {
      throw new Error("The test customer TEST_USER_EMAIL does not exist in Supabase Auth");
    }

    // In one transaction: if one insert fails, none of the rows are saved
    producerId = await sql.begin(async (sql) => {
      const [producer] = await sql<{ id: number }[]>`
        insert into producers (name, country) values (${testName}, 'Sverige') returning id
      `;

      // Two wines with only the required fields and a body of 4.
      // Region, grape, vintage, alcohol, food pairing and the other tastes are empty.
      for (const slug of [emptySlug, reviewedSlug]) {
        await sql`
          insert into products
            (slug, name, type, producer_id, country, price, volume_ml, body, description, image_url)
          values (${slug}, ${slug}, 'rott', ${producer.id}, 'Sverige', 100, 750, 4, ${slug}, '/globe.svg')
        `;
      }

      await sql`
        insert into reviews (user_id, product_id, rating)
        select ${user.id}, id, 4 from products where slug = ${reviewedSlug}
      `;

      return producer.id;
    });
  });

  // Runs even when a test fails. Deleting the wines also deletes their reviews.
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

  it("/viner/chianti-classico-2022 responds 200 and shows name and price", async () => {
    const { response, html } = await getWinePage("chianti-classico-2022");

    expect(response.status).toBe(200);
    expect(html).toContain("Chianti Classico");
    expect(html).toContain("149 kr");
  });

  it('the title is "<wine name> <vintage> | Korka Upp"', async () => {
    const { html } = await getWinePage("chianti-classico-2022");

    expect(html).toContain("<title>Chianti Classico 2022 | Korka Upp</title>");
  });

  it("a white wine's page sets the white wines' accent colour", async () => {
    const { response, html } = await getWinePage("chablis-2022");

    expect(response.status).toBe(200);
    expect(html).toContain("--color-accent:#6b5a12");
  });

  it("/viner/finns-inte responds 404", async () => {
    const { response, html } = await getWinePage("finns-inte");

    expect(response.status).toBe(404);
    expect(html).toContain("Vinet hittades inte");
  });

  it("fields without a value are not shown", async () => {
    const { response, html } = await getWinePage(emptySlug);

    expect(response.status).toBe(200);
    expect(html).toContain(`<title>${emptySlug} | Korka Upp</title>`);
    expect(html).toContain("Utan årgång");
    expect(html).toContain("Fyllighet");
    expect(html).not.toContain("Sötma");
    expect(html).not.toContain("Strävhet");
    expect(html).not.toContain("Fruktsyra");
    expect(html).not.toContain("Druva:");
    expect(html).not.toContain("Passar till:");
    expect(html).toContain("Inga omdömen än");
  });

  it("shows the average rating with one decimal and the number of reviews", async () => {
    const { html } = await getWinePage(reviewedSlug);

    expect(html).toContain("4,0/5 · 1 omdöme");
    expect(html).not.toContain("Inga omdömen än");
  });
});
