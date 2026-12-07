import sql from "./db";
import { decreaseStock } from "./stock";

// Owner: Orders.

export type PaymentResult = { changed: boolean; orderId: string | null; productIds: number[] };

// Touchpoint: makes the order with this Stripe session paid, only from
// pending, in one transaction (with decreaseStock).
export async function markOrderPaid(sessionId: string): Promise<PaymentResult> {
  return sql.begin(async (transaction) => {
    const [order] = await transaction<{ id: string }[]>`
      update orders
      set status = 'paid', paid_at = now()
      where stripe_session_id = ${sessionId} and status = 'pending'
      returning id
    `;
    if (!order) return { changed: false, orderId: null, productIds: [] };

    const productIds = await decreaseStock(transaction, order.id);
    return { changed: true, orderId: order.id, productIds };
  });
}

// Touchpoint: makes the order with this Stripe session cancelled, only from pending.
export async function markOrderCancelled(sessionId: string): Promise<PaymentResult> {
  const [order] = await sql<{ id: string }[]>`
    update orders
    set status = 'cancelled'
    where stripe_session_id = ${sessionId} and status = 'pending'
    returning id
  `;
  return { changed: Boolean(order), orderId: order?.id ?? null, productIds: [] };
}
