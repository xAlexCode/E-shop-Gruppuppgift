/* eslint-disable @typescript-eslint/no-unused-vars -- remove this line when the functions below are built */
import sql from "./db";

// Owner: Users. visibleOrder() moved here unchanged from lib/orders.ts in
// ticket 19; ticket 22 builds the guest cookie and the new rule.

// Touchpoint: the part of a query that decides who may see an order.
export function visibleOrder(id: string, userId: string | null) {
  return sql`orders.id = ${id} and (orders.user_id is null or orders.user_id = ${userId})`;
}

// Touchpoint: sets the cookie guest_order with the order's id.
export async function setGuestOrderCookie(orderId: string): Promise<void> {
  throw new Error("Not built yet");
}
