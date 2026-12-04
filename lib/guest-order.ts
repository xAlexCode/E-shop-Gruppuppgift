import { cookies } from "next/headers";
import sql from "./db";

// Owner: Users. A guest order is shown only in the browser that placed it:
// the cookie guest_order holds the id of that browser's latest guest order.

const cookieName = "guest_order";

// Touchpoint: the id in the browser's guest_order cookie, or null.
export async function getGuestOrderId(): Promise<string | null> {
  return (await cookies()).get(cookieName)?.value ?? null;
}

// Touchpoint: the part of a query that decides who may see an order.
// An account order is shown to its owner, a guest order only when the
// cookie holds its id. It is not async: postgres.js runs a piece of sql as
// its own query when it is awaited, so getGuestOrderId() is called first.
export function visibleOrder(id: string, userId: string | null, guestOrderId: string | null) {
  return sql`orders.id = ${id} and (
    orders.user_id = ${userId}
    or (orders.user_id is null and orders.id::text = ${guestOrderId})
  )`;
}

// Touchpoint: sets the cookie guest_order with the order's id. Called from a
// Route Handler. Lax, so the cookie comes along on the way back from Stripe.
export async function setGuestOrderCookie(orderId: string): Promise<void> {
  (await cookies()).set(cookieName, orderId, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });
}
