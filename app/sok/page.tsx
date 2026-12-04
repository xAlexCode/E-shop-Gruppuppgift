import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import sql from "@/lib/db";
import ProductCard, { type ProductCardWine } from "@/components/ProductCard";
import { getFavoriteIds } from "@/lib/favorites";
import { search, type SearchResult } from "@/lib/search";

export const metadata: Metadata = {
  title: "Sök",
};

// q: the search term, at most 100 characters. page: a whole number from 1.
// Without them the page shows every wine, from page 1.
const searchParamsSchema = z.object({
  q: z.string().trim().max(100).default(""),
  page: z.coerce.number().int().min(1).default(1),
});

type SearchParams = { [key: string]: string | string[] | undefined };

// A parameter can appear twice in the URL (?q=a&q=b). Then we use the first.
function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

// The URL for a page of the same search: q is left out when it is empty,
// and page when it is 1, so page 1 of "grill" is /sok?q=grill.
function pageUrl(q: string, page: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/sok?${query}` : "/sok";
}

// The breadcrumbs and the heading are static. Everything that depends on the URL
// reads searchParams, so it sits in <Suspense> and streams in, like on /viner.
export default function SearchPage(props: PageProps<"/sok">) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <span>Sök</span>
      </nav>

      <p className="mt-10 text-xs uppercase tracking-widest text-wine">Hitta din nästa favorit</p>
      <h1 className="mt-3 page-title">Sök bland våra viner</h1>

      <Suspense fallback={<p className="mt-10 text-muted">Söker…</p>}>
        <SearchResults searchParams={props.searchParams} />
      </Suspense>
    </section>
  );
}

async function SearchResults({ searchParams }: Pick<PageProps<"/sok">, "searchParams">) {
  const raw: SearchParams = await searchParams;
  const parsed = searchParamsSchema.safeParse({ q: first(raw.q), page: first(raw.page) });

  if (!parsed.success) {
    // Which field was wrong decides the message
    if (parsed.error.issues[0].path[0] === "q") {
      return (
        <>
          <SearchForm q="" />
          <Message text="Sökordet är för långt" />
        </>
      );
    }
    // page=abc, page=0 …: q itself is fine, so the link keeps it
    const q = String(first(raw.q) ?? "").trim();
    return (
      <>
        <SearchForm q={q} />
        <PageNotFound q={q} />
      </>
    );
  }

  const { q, page } = parsed.data;

  // Algolia only gives the ids. If it doesn't answer, the page still responds 200.
  let result: SearchResult;
  try {
    // Algolia's client uses random values, so wait for a real request before
    // searching, the same as Rating and Purchase on /viner/[slug].
    await connection();
    result = await search(q, page);
  } catch (error) {
    console.error("The search on /sok failed:", error);
    return (
      <>
        <SearchForm q={q} />
        <Message text="Sökningen fungerar inte just nu." />
      </>
    );
  }

  // A page after the last one, like page=99. With no hits at all there is still a page 1.
  if (page > Math.max(result.totalPages, 1)) {
    return (
      <>
        <SearchForm q={q} />
        <PageNotFound q={q} />
      </>
    );
  }

  if (result.productIds.length === 0) {
    return (
      <>
        <SearchForm q={q} />
        <Message text={`Inga viner matchar "${q}"`} />
      </>
    );
  }

  // The price, the stock and the rest come from the database, never from Algolia
  const rows = await sql<ProductCardWine[]>`
    select p.id, p.slug, p.name, p.type, p.country, p.vintage, p.price, p.stock, p.image_url,
           pr.name as producer
    from products p
    join producers pr on pr.id = p.producer_id
    where p.id in ${sql(result.productIds)}
  `;

  // The database returns the rows in any order, so put them in Algolia's order.
  // A wine that is in Algolia but no longer in the database is skipped.
  const wines = result.productIds
    .map((id) => rows.find((row) => row.id === id))
    .filter((wine) => wine !== undefined);

  // The logged-in customer's favorites, so their hearts are filled in
  const favoriteIds = await getFavoriteIds();

  return (
    <>
      <SearchForm q={q} />

      <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {/* The first row (at most 3 cards) is visible at once, so its images load eagerly */}
        {wines.map((wine, index) => (
          <ProductCard
            key={wine.id}
            wine={wine}
            isFavorite={favoriteIds.includes(wine.id)}
            eager={index < 3}
          />
        ))}
      </div>

      <nav aria-label="Sidor" className="mt-12 flex items-center justify-center gap-6 text-sm">
        {page > 1 && (
          <Link href={pageUrl(q, page - 1)} className="border border-ink px-4 py-2">
            ← Föregående
          </Link>
        )}
        <p>{`Sida ${page} av ${result.totalPages}`}</p>
        {page < result.totalPages && (
          <Link href={pageUrl(q, page + 1)} className="border border-ink px-4 py-2">
            Nästa →
          </Link>
        )}
      </nav>
    </>
  );
}

// A plain GET form filled in with q. It has no page field, so a new search
// starts on page 1. key={q} builds it again when q changes, since defaultValue
// is only used when a field is created.
function SearchForm({ q }: { q: string }) {
  return (
    <form key={q} action="/sok" method="get" className="mt-8 flex max-w-md border border-line bg-white p-1.5">
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Sök vin, druva, producent eller mat"
        aria-label="Sök vin, druva, producent eller mat"
        className="w-full bg-transparent px-4 text-sm outline-none placeholder:text-muted"
      />
      <button type="submit" className="bg-wine px-6 py-3 text-cream">
        Sök
      </button>
    </form>
  );
}

// No hits, a search term that is too long, or Algolia not answering:
// a message and a way on to every wine.
function Message({ text }: { text: string }) {
  return (
    <div className="mt-10">
      <p className="font-semibold text-3xl">{text}</p>
      <Link href="/viner" className="mt-4 inline-block underline">
        Se alla viner
      </Link>
    </div>
  );
}

function PageNotFound({ q }: { q: string }) {
  return (
    <div className="mt-10">
      <p className="font-semibold text-3xl">Sidan finns inte</p>
      <Link href={pageUrl(q, 1)} className="mt-4 inline-block underline">
        Till första sidan
      </Link>
    </div>
  );
}
