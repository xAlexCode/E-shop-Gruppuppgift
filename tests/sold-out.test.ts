import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

// Requires `npm run dev` to be running.
// Only reads the shop's own wines: Dom Pérignon has stock 0 and Tignanello
// stock 2 in the test data. The one row it creates and removes is the test
// wine "test-cart-stock" (and its producer), below.
// /viner shows 12 wines per page, so each card is fetched through a filter
// that puts it on page 1: the sparkling wines, and the Italian red wines.
// That clicking the disabled button doesn't change the cart is checked by hand:
// the cart lives in the browser's localStorage, and these tests run no JavaScript.
const BASE_URL = "http://localhost:3000";
const SOLD_OUT = "dom-perignon-2013";
const IN_STOCK = "tignanello-2021";

async function getHtml(path: string) {
  const response = await fetch(`${BASE_URL}${path}`, { headers: { Cookie: "age_ok=1" } });
  return response.text();
}

// The <article> of the card that links to the wine
function cardFor(html: string, slug: string) {
  const card = html.split("<article").find((part) => part.includes(`href="/viner/${slug}"`));
  return card?.split("</article>")[0] ?? "";
}

// Before the cart has loaded, every button is disabled in the server's HTML,
// so these checks show the text and the button; the state after loading is checked by hand.
const disabledButton = /<button[^>]*disabled=""[^>]*>Lägg i varukorg<\/button>/;

describe("P8: sold out on cards and the product page", () => {
  it("the wine with stock 0 shows Slutsåld on its card and its page, with the button disabled", async () => {
    const card = cardFor(await getHtml("/viner?typ=mousserande"), SOLD_OUT);
    expect(card).toContain("Slutsåld");
    expect(card).toMatch(disabledButton);

    const page = await getHtml(`/viner/${SOLD_OUT}`);
    expect(page).toContain("Slutsåld");
    expect(page).toMatch(disabledButton);
  });

  it("a wine with stock shows Lägg i varukorg and not Slutsåld", async () => {
    const card = cardFor(await getHtml("/viner?typ=rott&land=italien"), IN_STOCK);
    expect(card).toContain("Lägg i varukorg");
    expect(card).not.toContain("Slutsåld");

    const page = await getHtml(`/viner/${IN_STOCK}`);
    expect(page).toContain("Lägg i varukorg");
    expect(page).not.toContain("Slutsåld");
  });

  it("the quantity field for the wine with stock 2 goes no higher than 2", async () => {
    const page = await getHtml(`/viner/${IN_STOCK}`);
    const selector = page.match(/<select[^>]*>([\s\S]*?)<\/select>/)?.[1] ?? "";
    const options = [...selector.matchAll(/<option value="(\d+)"/g)].map((match) => Number(match[1]));

    expect(options).toEqual([1, 2]);
  });
});

// The cart reads the stock from GET /api/products, to stop + at the stock.
// The test makes its own wine with stock 3, since a real wine's stock changes
// when someone buys it, and removes it again. sql.end() is in the last describe.
describe("P8: the cart gets the stock", () => {
  const slug = "test-cart-stock";
  let producerId: number | undefined;
  let wineId: number;

  beforeAll(async () => {
    const [producer] = await sql<{ id: number }[]>`
      insert into producers (name, country) values (${slug}, 'Sverige') returning id
    `;
    producerId = producer.id;
    const [wine] = await sql<{ id: number }[]>`
      insert into products
        (slug, name, type, producer_id, country, price, volume_ml, description, image_url, stock)
      values (${slug}, ${slug}, 'rott', ${producerId}, 'Sverige', 100, 750, ${slug}, '/globe.svg', 3)
      returning id
    `;
    wineId = wine.id;
  });

  afterAll(async () => {
    if (producerId !== undefined) {
      await sql`delete from products where producer_id = ${producerId}`;
      await sql`delete from producers where id = ${producerId}`;
    }
  });

  it("GET /api/products returns the wine's stock", async () => {
    const response = await fetch(`${BASE_URL}/api/products?ids=${wineId}`);

    expect(response.status).toBe(200);
    const [product] = await response.json();
    expect(product.stock).toBe(3);
  });
});

// Tignanello has 2 bottles left. Chianti Classico has plenty, which the test
// reads from the database first, so it can't pass for the wrong reason.
// Both are only read, never changed.
describe("P8: few bottles left", () => {
  afterAll(async () => {
    await sql.end();
  });

  it("Tignanello shows Bara 2 flaskor kvar on its page and its card", async () => {
    const page = await getHtml(`/viner/${IN_STOCK}`);
    expect(page).toContain("Bara 2 flaskor kvar");

    const card = cardFor(await getHtml("/viner?typ=rott&land=italien"), IN_STOCK);
    expect(card).toContain("Bara 2 flaskor kvar");
  });

  it("a wine with 6 or more bottles shows no such text", async () => {
    const [chianti] = await sql<{ stock: number }[]>`
      select stock from products where slug = 'chianti-classico-2022'
    `;
    expect(chianti.stock).toBeGreaterThanOrEqual(6);

    const page = await getHtml("/viner/chianti-classico-2022");
    expect(page).not.toContain("flaskor kvar");
    expect(page).not.toContain("flaska kvar");

    const card = cardFor(await getHtml("/viner?typ=rott&land=italien"), "chianti-classico-2022");
    expect(card).toContain("Lägg i varukorg");
    expect(card).not.toContain("kvar");
  });
});
