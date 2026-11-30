import sql from "./db";

export async function hasPurchased(userId: string, productId: number): Promise<boolean> {
  const [result] = await sql<{ purchased: boolean }[]>`
    select exists (
      select 1
      from orders
      join order_items on order_items.order_id = orders.id
      where orders.user_id = ${userId}
        and order_items.product_id = ${productId}
    ) as purchased
  `;

  return result.purchased;
}
