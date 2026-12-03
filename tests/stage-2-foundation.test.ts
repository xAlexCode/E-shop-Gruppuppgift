import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";

describe("19: stage 2 foundation", () => {
  const testName = `test-stage-2-${randomUUID()}`;
  let producerId: number | undefined;

  beforeAll(async () => {
    const [producer] = await sql<{ id: number }[]>`
      insert into producers (name, country) values (${testName}, 'Sverige') returning id
    `;
    producerId = producer.id;
  });

  afterAll(async () => {
    try {
      await sql`delete from orders where name = ${testName}`;
      await sql`delete from products where producer_id = ${producerId ?? null}`;
      await sql`delete from producers where name = ${testName}`;
    } finally {
      await sql.end();
    }
  });

  it("has the stage 2 columns and no payment_method", async () => {
    const columns = await sql<{ table_name: string; column_name: string }[]>`
      select table_name, column_name
      from information_schema.columns
      where table_schema = 'public' and table_name in ('products', 'orders')
    `;
    const names = columns.map((column) => `${column.table_name}.${column.column_name}`);

    expect(names).toEqual(expect.arrayContaining([
      "products.stock",
      "orders.stripe_session_id",
      "orders.paid_at",
      "orders.email_sent_at",
    ]));
    expect(names).not.toContain("orders.payment_method");
  });

  it("gives the shop's wines stock 0 for one, 2 for one and 24 for the rest", async () => {
    const stocks = await sql<{ stock: number; count: number }[]>`
      select stock, count(*)::int as count
      from products
      where slug not like 'test-%'
      group by stock
      order by stock
    `;

    expect(stocks.map((row) => row.stock)).toEqual([0, 2, 24]);
    expect(stocks[0].count).toBe(1);
    expect(stocks[1].count).toBe(1);
  });

  it("has no old orders left with the status mottagen", async () => {
    const [{ count }] = await sql<{ count: number }[]>`
      select count(*)::int as count from orders where status = 'mottagen'
    `;
    expect(count).toBe(0);
  });

  it("saves a new order as pending", async () => {
    const [order] = await sql<{ status: string }[]>`
      insert into orders (name, email, street, postal_code, city, total)
      values (${testName}, 'delivered@resend.dev', 'Testgatan 1', '12345', 'Teststad', 159)
      returning status
    `;
    expect(order.status).toBe("pending");
  });

  it("refuses an order with an unknown status", async () => {
    await expect(sql`
      insert into orders (name, email, street, postal_code, city, total, status)
      values (${testName}, 'delivered@resend.dev', 'Testgatan 1', '12345', 'Teststad', 159, 'mottagen')
    `).rejects.toThrow(/orders_status_check/);
  });

  it("refuses a wine with a negative stock", async () => {
    await expect(sql`
      insert into products
        (slug, name, type, producer_id, country, price, volume_ml, description, image_url, stock)
      values (${testName}, ${testName}, 'rott', ${producerId!}, 'Sverige', 100, 750, ${testName}, '/globe.svg', -1)
    `).rejects.toThrow(/products_stock_check/);
  });
});
