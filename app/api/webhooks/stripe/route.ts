import { sendOrderConfirmation } from "@/lib/email";
import { markOrderCancelled, markOrderPaid } from "@/lib/payments";
import { syncStock } from "@/lib/search";
import { verifyWebhook } from "@/lib/stripe";

export async function POST(request: Request) {
  let event;
  try {
    const signature = request.headers.get("stripe-signature");
    if (!signature) return new Response(null, { status: 400 });
    event = verifyWebhook(await request.text(), signature);
  } catch {
    return new Response(null, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.expired") {
      await markOrderCancelled(event.data.object.id);
    }

    if (event.type === "checkout.session.completed") {
      const { changed, orderId, productIds } = await markOrderPaid(event.data.object.id);
      if (changed && orderId) {
        try {
          await sendOrderConfirmation(orderId, `order-confirmation/${orderId}`);
        } catch {
          console.error("Could not send order confirmation via Resend", orderId);
        }

        try {
          await syncStock(productIds);
        } catch {
          console.error("Could not sync order stock to Algolia", orderId);
        }
      }
    }
  } catch {
    console.error("Could not update order for Stripe event", event.id);
    return new Response(null, { status: 500 });
  }

  return new Response(null, { status: 200 });
}
