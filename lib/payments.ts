/* eslint-disable @typescript-eslint/no-unused-vars -- remove this line when the functions below are built */
// Owner: Orders. Empty versions from ticket 19; Orders builds them in their
// stage 2 tickets.

export type PaymentResult = { changed: boolean; orderId: string | null; productIds: number[] };

// Touchpoint: makes the order with this Stripe session paid, only from
// pending, in one transaction (with decreaseStock).
export async function markOrderPaid(sessionId: string): Promise<PaymentResult> {
  throw new Error("Not built yet");
}

// Touchpoint: makes the order with this Stripe session cancelled, only from pending.
export async function markOrderCancelled(sessionId: string): Promise<PaymentResult> {
  throw new Error("Not built yet");
}
