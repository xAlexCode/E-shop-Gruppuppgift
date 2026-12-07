import sql from "./db";
import { getGuestOrderId, visibleOrder } from "./guest-order";

export function isOrderId(id: string): boolean {
  return /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
}

export async function canViewOrder(id: string, userId: string | null): Promise<boolean> {
  if (!isOrderId(id)) return false;

  const [order] = await sql`
    select id
    from orders
    where ${visibleOrder(id, userId, await getGuestOrderId())}
  `;
  return Boolean(order);
}

export async function hasPurchased(userId: string, productId: number): Promise<boolean> {
  const [result] = await sql<{ purchased: boolean }[]>`
    select exists (
      select 1
      from orders
      join order_items on order_items.order_id = orders.id
      where orders.user_id = ${userId}
        and orders.status = 'paid'
        and order_items.product_id = ${productId}
    ) as purchased
  `;

  return result.purchased;
}
