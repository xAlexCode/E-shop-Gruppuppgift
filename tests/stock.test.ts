import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import sql from "../lib/db";
import { checkStock, decreaseStock } from "../lib/stock";

// There is no route or page for these touchpoints, so the test calls them directly,
// with its own test wines and test orders. The shop's wines are never touched.
describe("20: stock check and decrease", () => {
  const testName = `test-stock-${randomUUID()}`;
  let producerId: number;
  let wineA: { id: number; name: string }; // stock 5
  let wineB: { id: number; name: string }; // stock 1
  let orderA: string; // two bottles of wine A
  let orderB: string; // two bottles of wine B

  async function createWine(suffix: string, stock: number) {
    const [wine] = await sql<{ id: number; name: string }[]>`
      insert into products
        (slug, name, type, producer_id, country, price, volume_ml, description, image_url, stock)
      values (${`${testName}-${suffix}`}, ${`${testName}-${suffix}`}, 'rott', ${producerId}, 'Sverige',
              100, 750, ${testName}, '/globe.svg', ${stock})
      returning id, name
    `;
    return wine;
  }

  async function createOrder(productId: number, quantity: number) {
    const [order] = await sql<{ id: string }[]>`
      insert into orders (name, email, street, postal_code, city, total)
      values (${testName}, 'delivered@resend.dev', 'Testgatan 1', '12345', 'Teststad', ${100 * quantity + 59})
      returning id
    `;
    await sql`
      insert into order_items (order_id, product_id, quantity, unit_price)
      values (${order.id}, ${productId}, ${quantity}, 100)
    `;
    return order.id;
  }

  async function stockOf(productId: number) {
    const [product] = await sql<{ stock: number }[]>`select stock from products where id = ${productId}`;
    return product.stock;
  }

  beforeAll(async () => {
    const [producer] = await sql<{ id: number }[]>`
      insert into producers (name, country) values (${testName}, 'Sverige') returning id
    `;
    producerId = producer.id;
    wineA = await createWine("a", 5);
    wineB = await createWine("b", 1);
    orderA = await createOrder(wineA.id, 2);
    orderB = await createOrder(wineB.id, 2);
  });

  afterAll(async () => {
    try {
      // order_items go with their orders (on delete cascade).
      await sql`delete from orders where name = ${testName}`;
      await sql`delete from products where producer_id = ${producerId ?? null}`;
      await sql`delete from producers where name = ${testName}`;
    } finally {
      await sql.end();
    }
  });

  // The checkStock tests run first, before decreaseStock changes the stock.
  it("checkStock() returns null when every wine has enough bottles", async () => {
    const result = await checkStock([
      { productId: wineA.id, quantity: 1 },
      { productId: wineB.id, quantity: 1 },
    ]);
    expect(result).toBeNull();
  });

  it("checkStock() returns the wine's name and stock when the quantity is higher than the stock", async () => {
    const result = await checkStock([
      { productId: wineA.id, quantity: 1 },
      { productId: wineB.id, quantity: 2 },
    ]);
    expect(result).toEqual({ name: wineB.name, stock: 1 });
  });

  it("decreaseStock() lowers a wine with stock 5 to 3 for two bottles, and returns its id", async () => {
    // Run inside a transaction, the same way the webhook in ticket 26 will.
    const productIds = await sql.begin((transaction) => decreaseStock(transaction, orderA));

    expect(productIds).toEqual([wineA.id]);
    expect(await stockOf(wineA.id)).toBe(3);
  });

  it("decreaseStock() stops at 0 for a wine with stock 1 and two bottles, and logs the oversale", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await sql.begin((transaction) => decreaseStock(transaction, orderB));

      expect(await stockOf(wineB.id)).toBe(0);
      expect(consoleError).toHaveBeenCalledWith(expect.stringContaining(wineB.name));
    } finally {
      consoleError.mockRestore();
    }
  });
});
