import { algoliasearch } from "algoliasearch";
// A relative path with .ts, not @/lib/db, so `npm run sync:search` can run this
// file with Node directly: Node resolves neither @/ nor imports without an extension.
import sql from "../db.ts";

// Owner: Products. The Algolia adapter: the only file that talks to Algolia.
// The rest of the shop uses the three functions below.

export type SearchResult = { productIds: number[]; page: number; totalPages: number };

// Server-only keys from .env, never NEXT_PUBLIC_.
// The time limits: 2 s to connect, 3 s to search (a read), 5 s to write.
const client = algoliasearch(process.env.ALGOLIA_APP_ID!, process.env.ALGOLIA_WRITE_KEY!, {
  timeouts: { connect: 2000, read: 3000, write: 5000 },
});
const indexName = process.env.ALGOLIA_INDEX_NAME!;

// Touchpoint: 6 wines per page; throws when Algolia doesn't answer.
// page starts at 1, as in the URL; Algolia's pages start at 0.
export async function search(q: string, page: number): Promise<SearchResult> {
  const result = await client.searchSingleIndex({
    indexName,
    searchParams: {
      query: q,
      page: page - 1,
      hitsPerPage: 6,
      // Only the ids: the price and stock are read from the database
      attributesToRetrieve: [],
    },
  });

  return {
    productIds: result.hits.map((hit) => Number(hit.objectID)),
    page,
    totalPages: result.nbPages ?? 0,
  };
}

// Touchpoint: reads the stock from the database and updates only wines that
// are already in Algolia; throws on failure.
export async function syncStock(productIds: number[]): Promise<void> {
  if (productIds.length === 0) return;

  const products = await sql<{ id: number; stock: number }[]>`
    select id, stock from products where id in ${sql(productIds)}
  `;

  // createIfNotExists: false means a wine that isn't in Algolia is skipped,
  // so a test wine from the tests never ends up in the index.
  await client.partialUpdateObjects({
    indexName,
    objects: products.map((product) => ({ objectID: String(product.id), stock: product.stock })),
    createIfNotExists: false,
  });
}

// Touchpoint: sends every wine to Algolia and returns how many; safe to run again.
export async function syncAllProducts(): Promise<number> {
  // test-… wines only exist while a test runs. If a sync runs at the same time,
  // the filter keeps them out of Algolia, since nothing would remove them there.
  const products = await sql<{
    id: number;
    name: string;
    producer: string;
    grape: string | null;
    food_pairing: string | null;
    type: string;
    country: string;
    price: number;
    stock: number;
  }[]>`
    select p.id, p.name, pr.name as producer, p.grape, p.food_pairing,
           p.type, p.country, p.price, p.stock
    from products p
    join producers pr on pr.id = p.producer_id
    where p.slug not like 'test-%'
  `;

  // The fields the search looks in. The others are only stored.
  await client.setSettings({
    indexName,
    indexSettings: { searchableAttributes: ["name", "producer", "grape", "food_pairing"] },
  });

  // The wine's id is the objectID, so running this again overwrites each wine
  // instead of adding a duplicate.
  await client.saveObjects({
    indexName,
    objects: products.map((product) => ({ objectID: String(product.id), ...product })),
  });

  return products.length;
}
