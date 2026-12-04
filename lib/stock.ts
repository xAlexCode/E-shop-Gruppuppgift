import type postgres from "postgres";
import sql from "./db";

// Owner: Products. Two touchpoints for Orders: checkStock in POST /api/orders
// (ticket 24) and decreaseStock in the Stripe webhook (ticket 26).

export type StockItem = { productId: number; quantity: number };

// Touchpoint: null when there is enough of every wine, otherwise the first
// wine that hasn't enough, with its name and stock. Reads the database.
export async function checkStock(items: StockItem[]): Promise<{ name: string; stock: number } | null> {
  if (items.length === 0) return null;

  const ids = items.map((item) => item.productId);
  const products = await sql<{ id: number; name: string; stock: number }[]>`
    select id, name, stock from products where id in ${sql(ids)}
  `;

  // Go through the cart in its own order, so the first wine short of stock is the one we report.
  for (const item of items) {
    const product = products.find((row) => row.id === item.productId);
    if (product && product.stock < item.quantity) {
      return { name: product.name, stock: product.stock };
    }
  }
  return null;
}

// Touchpoint: runs inside Orders' transaction in the webhook. Lowers each
// wine's stock by its quantity, never below 0, logs a wine that sold out,
// and returns the order's product ids.
// It only uses `transaction`, never `sql`, so if Orders' transaction is rolled
// back, the stock goes back too.
export async function decreaseStock(transaction: postgres.TransactionSql, orderId: string): Promise<number[]> {
  const rows = await transaction<{ productId: number; quantity: number; name: string; stock: number }[]>`
    select oi.product_id as "productId", oi.quantity, p.name, p.stock
    from order_items oi
    join products p on p.id = oi.product_id
    where oi.order_id = ${orderId}
  `;

  for (const row of rows) {
    // Someone else bought the last bottles while this customer was paying.
    if (row.stock < row.quantity) {
      console.error(`Oversold: ${row.name} had ${row.stock} bottles, order ${orderId} wanted ${row.quantity}`);
    }
    // greatest(..., 0) keeps the stock at 0 or above, so the table's check never fails.
    await transaction`
      update products set stock = greatest(stock - ${row.quantity}, 0) where id = ${row.productId}
    `;
  }

  return rows.map((row) => row.productId);
}
