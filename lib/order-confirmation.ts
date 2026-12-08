import sql from "./db";
import { formatPrice } from "./format";
import { sendEmail } from "./integrations/email";

// Owner: Users. Built in ticket 21.

type Order = {
  order_number: number;
  email: string;
  shipping: number;
  total: number;
};

type Row = {
  name: string;
  quantity: number;
  unit_price: number;
};

// Touchpoint: reads the order and its rows from the database, sends the
// confirmation email, then sets email_sent_at; throws on failure.
// The webhook uses the key order-confirmation/<orderId>, "Skicka igen" a new key per try.
export async function sendOrderConfirmation(orderId: string, idempotencyKey: string): Promise<void> {
  const [order] = await sql<Order[]>`
    select order_number, email, shipping, total
    from orders
    where id = ${orderId}
  `;
  if (!order) {
    throw new Error("Order not found");
  }

  const rows = await sql<Row[]>`
    select products.name, order_items.quantity, order_items.unit_price
    from order_items
    join products on products.id = order_items.product_id
    where order_items.order_id = ${orderId}
    order by order_items.id
  `;

  // The address is always the one saved on the order, never one from the browser.
  // If Resend fails, sendEmail throws and the line below that sets email_sent_at never runs.
  await sendEmail({
    to: order.email,
    subject: `Orderbekräftelse #${order.order_number} | Korka Upp`,
    html: confirmationHtml(order, rows),
    idempotencyKey,
  });

  await sql`update orders set email_sent_at = now() where id = ${orderId}`;
}

// The email's content: one table row per wine, then shipping and total.
// Only the shop's own data goes in (wine names and numbers), no text the customer typed.
function confirmationHtml(order: Order, rows: Row[]): string {
  const wineRows = rows
    .map(
      (row) => `
        <tr>
          <td>${row.name}</td>
          <td style="text-align: right">${row.quantity}</td>
          <td style="text-align: right">${formatPrice(row.unit_price)}</td>
          <td style="text-align: right">${formatPrice(row.quantity * row.unit_price)}</td>
        </tr>`,
    )
    .join("");

  return `
    <h1>Tack för din beställning!</h1>
    <p>Vi har tagit emot din betalning för order #${order.order_number}.</p>
    <table cellpadding="6">
      <tr>
        <th style="text-align: left">Vin</th>
        <th style="text-align: right">Antal</th>
        <th style="text-align: right">Styckpris</th>
        <th style="text-align: right">Summa</th>
      </tr>
      ${wineRows}
      <tr>
        <td colspan="3">Frakt</td>
        <td style="text-align: right">${formatPrice(order.shipping)}</td>
      </tr>
      <tr>
        <td colspan="3"><strong>Totalt</strong></td>
        <td style="text-align: right"><strong>${formatPrice(order.total)}</strong></td>
      </tr>
    </table>
    <p>Skål!<br>Korka Upp</p>
  `;
}
