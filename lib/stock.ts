/* eslint-disable @typescript-eslint/no-unused-vars -- remove this line when the functions below are built */
import type postgres from "postgres";

// Owner: Products. Empty versions from ticket 19, so Orders can call them
// from day one. Products builds them in their stage 2 tickets.

export type StockItem = { productId: number; quantity: number };

// Touchpoint: null when there is enough of every wine, otherwise the first
// wine that hasn't enough, with its name and stock. Reads the database.
export async function checkStock(items: StockItem[]): Promise<{ name: string; stock: number } | null> {
  throw new Error("Not built yet");
}

// Touchpoint: runs inside Orders' transaction in the webhook. Lowers each
// wine's stock by its quantity, never below 0, logs a wine that sold out,
// and returns the order's product ids.
export async function decreaseStock(transaction: postgres.TransactionSql, orderId: string): Promise<number[]> {
  throw new Error("Not built yet");
}
