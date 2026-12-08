import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AccountMenu from "@/components/AccountMenu";
import ResendEmailButton from "@/components/ResendEmailButton";
import { getUser } from "@/lib/auth";
import sql from "@/lib/db";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Mina ordrar",
};

type OrderSummary = {
  id: string;
  order_number: number;
  created_at: Date;
  bottle_count: number;
  total: number;
  status: "pending" | "paid" | "cancelled";
};

// The order's status, as the customer reads it
const statusLabels = {
  paid: "Betald",
  pending: "Väntar på betalning",
  cancelled: "Avbruten",
};

export default function OrderHistoryPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted" aria-label="Brödsmulor">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <Link href="/konto">Mitt konto</Link>
        <span className="mx-3">/</span>
        <span>Mina ordrar</span>
      </nav>

      <h1 className="mt-10 page-title">Mina ordrar</h1>

      <div className="mt-10 grid gap-8 md:grid-cols-[200px_1fr]">
        <AccountMenu />
        <Suspense fallback={<p className="text-muted">Hämtar dina ordrar…</p>}>
          <OrderList />
        </Suspense>
      </div>
    </section>
  );
}

async function OrderList() {
  const user = await getUser();

  if (!user) {
    redirect("/logga-in");
  }

  const orders = await sql<OrderSummary[]>`
    select orders.id, orders.order_number, orders.created_at, orders.total, orders.status,
           coalesce(sum(order_items.quantity), 0)::int as bottle_count
    from orders
    left join order_items on order_items.order_id = orders.id
    where orders.user_id = ${user.id}
    group by orders.id
    order by orders.created_at desc, orders.order_number desc
  `;

  if (orders.length === 0) {
    return (
      <div className="bg-sand px-6 py-12 text-center">
        <p className="font-semibold text-3xl">Du har inga ordrar än</p>
        <Link href="/viner" className="mt-6 inline-block bg-accent px-7 py-3 text-sm font-semibold text-white">
          Se alla viner
        </Link>
      </div>
    );
  }

  return (
    <ul className="border-t border-line">
      {orders.map((order) => (
        <li key={order.id} className="border-b border-line">
          <Link
            href={`/order/${order.id}`}
            className="grid gap-2 py-4 underline-offset-4 hover:underline sm:grid-cols-5 sm:items-center"
          >
            <span className="font-semibold">#{order.order_number}</span>
            <time dateTime={order.created_at.toISOString()}>
              {order.created_at.toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" })}
            </time>
            <span>{order.bottle_count} {order.bottle_count === 1 ? "flaska" : "flaskor"}</span>
            <span>{statusLabels[order.status]}</span>
            <span className="font-semibold sm:text-right">{formatPrice(order.total)}</span>
          </Link>
          {/* Outside the link, so a click sends the email and doesn't open the order */}
          {order.status === "paid" && (
            <div className="pb-4">
              <ResendEmailButton orderId={order.id} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
