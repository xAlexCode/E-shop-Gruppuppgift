/* eslint-disable @typescript-eslint/no-unused-vars -- remove this line when the functions below are built */
// Owner: Products. Empty versions from ticket 19, so the other roles can call
// them from day one. Products builds them in their stage 2 tickets.

export type SearchResult = { productIds: number[]; page: number; totalPages: number };

// Touchpoint: 6 wines per page; throws when Algolia doesn't answer.
export async function search(q: string, page: number): Promise<SearchResult> {
  throw new Error("Not built yet");
}

// Touchpoint: reads the stock from the database and updates only wines that
// are already in Algolia; throws on failure.
export async function syncStock(productIds: number[]): Promise<void> {
  throw new Error("Not built yet");
}

// Touchpoint: sends every wine to Algolia and returns how many; safe to run again.
export async function syncAllProducts(): Promise<number> {
  throw new Error("Not built yet");
}
