import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";
import { hasPurchased } from "../lib/orders";

describe("hasPurchased", () => {
  const testName = `test-has-purchased-${randomUUID()}`;
  let userId: string;
  let fixtures: {
    producerId: number;
    productIds: number[];
    orderIds: string[];
  } | undefined;

  beforeAll(async () => {
    const email = process.env.TEST_USER_EMAIL;
    if (!email) {
      throw new Error("TEST_USER_EMAIL is required for the purchase tests");
    }

    const [user] = await sql<{ id: string }[]>`
      select id from auth.users where email = ${email}
    `;
    if (!user) {
      throw new Error("The test customer does not exist in Supabase Auth");
    }
    userId = user.id;

    fixtures = await sql.begin(async (sql) => {
      const [producer] = await sql<{ id: number }[]>`
        insert into producers (name, country)
        values (${testName}, 'Sverige')
        returning id
      `;

      const productIds: number[] = [];
      for (const suffix of ["paid", "pending", "cancelled", "guest", "unbought"]) {
        const name = `${testName}-${suffix}`;
        const [product] = await sql<{ id: number }[]>`
          insert into products
            (slug, name, type, producer_id, country, price, volume_ml, description, image_url)
          values (${name}, ${name}, 'rott', ${producer.id}, 'Sverige', 100, 750, ${name}, '/globe.svg')
          returning id
        `;
        productIds.push(product.id);
      }

      const orderIds: string[] = [];
      const orders = [
        { name: "paid", status: "paid", owner: userId },
        { name: "pending", status: "pending", owner: userId },
        { name: "cancelled", status: "cancelled", owner: userId },
        { name: "guest", status: "paid", owner: null },
      ];
      for (const [index, order] of orders.entries()) {
        const [createdOrder] = await sql<{ id: string }[]>`
          insert into orders (user_id, name, email, street, postal_code, city, total, status)
          values (${order.owner}, ${`${testName}-${order.name}`}, ${email}, 'Testgatan 1', '12345', 'Teststad', 159, ${order.status})
          returning id
        `;
        orderIds.push(createdOrder.id);
        await sql`
          insert into order_items (order_id, product_id, quantity, unit_price)
          values (${createdOrder.id}, ${productIds[index]}, 1, 100)
        `;
      }

      return { producerId: producer.id, productIds, orderIds };
    });
  });

  afterAll(async () => {
    try {
      if (fixtures) {
        const { orderIds, productIds, producerId } = fixtures;
        await sql.begin(async (sql) => {
          await sql`delete from orders where id in ${sql(orderIds)}`;
          await sql`delete from products where id in ${sql(productIds)}`;
          await sql`delete from producers where id = ${producerId}`;
        });
      }
    } finally {
      await sql.end();
    }
  });

  it("returns true for a wine on the customer's paid order", async () => {
    expect(await hasPurchased(userId, fixtures!.productIds[0])).toBe(true);
  });

  it("returns false for a wine on the customer's pending order", async () => {
    expect(await hasPurchased(userId, fixtures!.productIds[1])).toBe(false);
  });

  it("returns false for a wine on the customer's cancelled order", async () => {
    expect(await hasPurchased(userId, fixtures!.productIds[2])).toBe(false);
  });

  it("ignores a paid guest order with the customer's email", async () => {
    expect(await hasPurchased(userId, fixtures!.productIds[3])).toBe(false);
  });

  it("returns false for a wine without an order item", async () => {
    expect(await hasPurchased(userId, fixtures!.productIds[4])).toBe(false);
  });
});
