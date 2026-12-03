/* eslint-disable @typescript-eslint/no-unused-vars -- remove this line when the functions below are built */
// Owner: Users. Empty version from ticket 19; Users builds it in ticket 21.

// Touchpoint: reads the order and its rows from the database, sends the
// confirmation email, then sets email_sent_at; throws on failure.
// The webhook uses the key order-confirmation/<orderId>, "Skicka igen" a new key per try.
export async function sendOrderConfirmation(orderId: string, idempotencyKey: string): Promise<void> {
  throw new Error("Not built yet");
}
