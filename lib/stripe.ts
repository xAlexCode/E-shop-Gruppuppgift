/* eslint-disable @typescript-eslint/no-unused-vars -- remove this line when the functions below are built */
import type Stripe from "stripe";

// Owner: Orders. The only code that talks to Stripe. Empty versions from
// ticket 19; Orders builds them in their stage 2 tickets.

export type CheckoutOrder = {
  id: string;
  email: string;
  shipping: number;
  items: { name: string; quantity: number; unitPrice: number }[];
};

// Touchpoint: creates a Stripe Checkout Session and returns its id and url.
export async function createCheckout(order: CheckoutOrder): Promise<{ id: string; url: string }> {
  throw new Error("Not built yet");
}

// Touchpoint: returns Stripe's event, or throws when the signature is wrong.
export function verifyWebhook(body: string, signature: string): Stripe.Event {
  throw new Error("Not built yet");
}
