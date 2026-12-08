import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import sql from "../lib/db";
import { sendOrderConfirmation } from "../lib/order-confirmation";
import { sendEmail } from "../lib/integrations/email";

// sendOrderConfirmation() has neither a route nor a page, so the test calls it directly.
// The emails go to Resend's test address, so no real person gets them.
describe("21: order confirmation email", () => {
  const testName = `test-email-${randomUUID()}`;
  const testEmail = "delivered@resend.dev";
  let producerId: number | undefined;
  let productId: number | undefined;

  // Creates a paid test order with two bottles of the test wine and returns its id.
  async function createPaidOrder(): Promise<string> {
    const [order] = await sql<{ id: string }[]>`
      insert into orders (name, email, street, postal_code, city, total, status, paid_at)
      values (${testName}, ${testEmail}, 'Testgatan 1', '12345', 'Teststad', 259, 'paid', now())
      returning id
    `;
    await sql`
      insert into order_items (order_id, product_id, quantity, unit_price)
      values (${order.id}, ${productId!}, 2, 100)
    `;
    return order.id;
  }

  async function emailSentAt(orderId: string) {
    const [order] = await sql<{ email_sent_at: Date | null }[]>`
      select email_sent_at from orders where id = ${orderId}
    `;
    return order.email_sent_at;
  }

  beforeAll(async () => {
    const [producer] = await sql<{ id: number }[]>`
      insert into producers (name, country) values (${testName}, 'Sverige') returning id
    `;
    producerId = producer.id;

    const [product] = await sql<{ id: number }[]>`
      insert into products
        (slug, name, type, producer_id, country, price, volume_ml, description, image_url)
      values
        (${testName}, ${testName}, 'rott', ${producerId}, 'Sverige', 100, 750, ${testName}, '/globe.svg')
      returning id
    `;
    productId = product.id;
  });

  afterAll(async () => {
    try {
      // Deleting the orders also deletes their rows (on delete cascade).
      await sql`delete from orders where name = ${testName}`;
      await sql`delete from products where id = ${productId ?? null}`;
      await sql`delete from producers where id = ${producerId ?? null}`;
    } finally {
      await sql.end();
    }
  });

  it("sends the email for a paid order and sets email_sent_at", async () => {
    const orderId = await createPaidOrder();
    expect(await emailSentAt(orderId)).toBeNull();

    await sendOrderConfirmation(orderId, `test-${randomUUID()}`);

    expect(await emailSentAt(orderId)).not.toBeNull();
  });

  it("gives only one email for the same idempotency key", async () => {
    const email = {
      to: testEmail,
      subject: testName,
      html: `<p>${testName}</p>`,
      idempotencyKey: `test-${randomUUID()}`,
    };

    const firstId = await sendEmail(email);
    const secondId = await sendEmail(email);

    // Resend answers the second time with the first email's id instead of sending a new one.
    expect(secondId).toBe(firstId);
  });

  it("throws with a wrong RESEND_API_KEY and leaves email_sent_at unchanged", async () => {
    const orderId = await createPaidOrder();
    const rightKey = process.env.RESEND_API_KEY;
    process.env.RESEND_API_KEY = "re_wrong";

    try {
      await expect(sendOrderConfirmation(orderId, `test-${randomUUID()}`)).rejects.toThrow();
    } finally {
      process.env.RESEND_API_KEY = rightKey;
    }

    expect(await emailSentAt(orderId)).toBeNull();
  });
});
