import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/auth";
import sql from "@/lib/db";
import { getGuestOrderId, visibleOrder } from "@/lib/guest-order";
import { isOrderId } from "@/lib/orders";
import { formatPrice } from "@/lib/format";
import ClearCartOnConfirmation from "./ClearCartOnConfirmation";

export const metadata: Metadata = { title: "Orderbekräftelse" };
export const instant = false;

type Order = {
  order_number: number;
  user_id: string | null;
  created_at: Date;
  name: string;
  street: string;
  postal_code: string;
  city: string;
  shipping: number;
  total: number;
  status: "pending" | "paid" | "cancelled";
};

export default async function OrderConfirmation({ params }: PageProps<"/order/[uuid]">) {
  const { uuid } = await params;
  if (!isOrderId(uuid)) notFound();

  const user = await getUser();
  const [order] = await sql<Order[]>`
    select order_number, user_id, created_at, name, street, postal_code, city,
           shipping, total, status
    from orders
    where ${visibleOrder(uuid, user?.id ?? null, await getGuestOrderId())}
  `;
  if (!order) notFound();

  const items = await sql<{ id: number; name: string; quantity: number; unit_price: number }[]>`
    select order_items.id, products.name, order_items.quantity, order_items.unit_price
    from order_items
    join products on products.id = order_items.product_id
    where order_items.order_id = ${uuid}
    order by order_items.id
  `;
  const date = order.created_at.toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" });

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-2 page-title">Orderbekräftelse</h1>
      <p className="mb-6">Order #{order.order_number} · <time>{date}</time></p>

      {order.status !== "cancelled" && <ClearCartOnConfirmation />}
      {order.status === "paid" && (
        <div className="mb-6">
          <p className="font-semibold">Tack för din beställning!</p>
          <p>Betald</p>
        </div>
      )}
      {order.status === "pending" && (
        <div className="mb-6">
          <p>Väntar på betalning. Ladda om sidan om en liten stund.</p>
          <a href={`/order/${uuid}`} className="underline">Uppdatera</a>
        </div>
      )}
      {order.status === "cancelled" && (
        <div className="mb-6">
          <p>Betalningen avbröts</p>
          <Link href="/varukorg" className="underline">Till varukorgen</Link>
        </div>
      )}

      <section className="bg-sand p-6">
        <h2 className="font-display tracking-[0.02em] text-2xl">Din beställning</h2>
        <ul className="mt-4 divide-y divide-line">
          {items.map((item) => (
            <li key={item.id} className="py-3">
              <p className="font-semibold text-xl">{item.name}</p>
              <p className="text-sm">{item.quantity} st · {formatPrice(item.unit_price)}/st</p>
            </li>
          ))}
        </ul>
        <dl className="space-y-3 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt>Frakt</dt><dd>{formatPrice(order.shipping)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Totalt</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </section>

      <section className="mt-6">
        <h2 className="font-display tracking-[0.02em] text-2xl">Leveransadress</h2>
        <address className="mt-2 text-sm not-italic">
          {order.name}<br />
          {order.street}<br />
          {order.postal_code} {order.city}
        </address>
      </section>

      {order.user_id === null && (
        <p className="mt-6 text-sm">
          Skapa ett konto nästa gång, så sparas dina ordrar och favoriter.{" "}
          <Link href="/registrera" className="underline">Skapa konto</Link>
        </p>
      )}
    </section>
  );
}
