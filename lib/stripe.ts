import Stripe from "stripe";

// Owner: Orders. The only code that talks to Stripe.

export type CheckoutOrder = {
  id: string;
  email: string;
  shipping: number;
  items: { name: string; quantity: number; unitPrice: number }[];
};

// Touchpoint: creates a Stripe Checkout Session and returns its id and url.
export async function createCheckout(order: CheckoutOrder): Promise<{ id: string; url: string }> {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
    timeout: 10_000,
    maxNetworkRetries: 1,
  });
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const items = [...order.items, { name: "Frakt", quantity: 1, unitPrice: order.shipping }];
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    allowed_payment_method_types: ["card"],
    locale: "sv",
    customer_email: order.email,
    metadata: { orderId: order.id },
    // Allow time for the request to reach Stripe, which requires at least 30 minutes.
    expires_at: Math.ceil(Date.now() / 1000) + 30 * 60 + 15,
    success_url: new URL(`/order/${order.id}`, siteUrl).href,
    cancel_url: new URL("/varukorg", siteUrl).href,
    line_items: items.map(({ name, quantity, unitPrice }) => ({
      quantity,
      price_data: {
        currency: "sek",
        product_data: { name },
        unit_amount: unitPrice * 100,
      },
    })),
  }, { idempotencyKey: order.id });

  if (!session.url) throw new Error("Stripe Checkout Session has no URL");
  return { id: session.id, url: session.url };
}

// Touchpoint: returns Stripe's event, or throws when the signature is wrong.
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- implemented in ticket 26
export function verifyWebhook(body: string, signature: string): Stripe.Event {
  throw new Error("Not built yet");
}
