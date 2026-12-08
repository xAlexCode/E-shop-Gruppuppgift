import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { z } from "zod";
import sql from "@/lib/db";
import { PageNotFound, Pagination } from "@/components/Pagination";
import ProductCard, { type ProductCardWine } from "@/components/ProductCard";
import WineFilters from "@/components/WineFilters";
import { getFavoriteIds } from "@/lib/favorites";
import { WINE_TYPES, accentStyle } from "@/lib/wine-types";
import {
  PER_PAGE,
  PRICE_RANGES,
  SORT_OPTIONS,
  pageUrl,
  readFilters,
  urlWithout,
  type WineFilters as Filters,
} from "@/lib/wine-filters";

export const metadata: Metadata = {
  title: "Alla viner",
};

// page: a whole number from 1, as on /sok. Without it the list starts on page 1.
const pageSchema = z.coerce.number().int().min(1).default(1);

// The breadcrumbs are static. Everything that depends on the URL
// (?typ=, ?land= …) reads searchParams, so it sits in <Suspense> and streams in
// when the query is done (Cache Components). The heading depends on ?typ=,
// so it is inside <Suspense> too.
export default function WinesPage(props: PageProps<"/viner">) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-muted">
        <Link href="/">Hem</Link>
        <span className="mx-3">/</span>
        <span>Alla viner</span>
      </nav>

      <Suspense fallback={<p className="mt-10 text-muted">Hämtar viner…</p>}>
        <WineList searchParams={props.searchParams} />
      </Suspense>
    </section>
  );
}

async function WineList({ searchParams }: Pick<PageProps<"/viner">, "searchParams">) {
  const raw = await searchParams;
  const filters = readFilters(raw);

  // ?page= can appear twice in the URL too. Then we use the first, like the filters.
  const parsedPage = pageSchema.safeParse(Array.isArray(raw.page) ? raw.page[0] : raw.page);

  // The price range's limits, e.g. 150 and 250 for ?pris=150-250
  const priceRange = PRICE_RANGES.find((range) => range.value === filters.pris);

  // Each filter adds one condition, or nothing (sql``) when it isn't set.
  // The values always go in as ${…}, so they can't change the query.
  // The same conditions are used to count the hits and to fetch one page of them.
  const where = sql`
    where true
      ${filters.typ ? sql`and p.type = ${filters.typ}` : sql``}
      ${filters.land ? sql`and lower(p.country) = ${filters.land}` : sql``}
      ${filters.druva ? sql`and lower(p.grape) = ${filters.druva}` : sql``}
      ${priceRange ? sql`and p.price >= ${priceRange.min}` : sql``}
      ${priceRange?.max ? sql`and p.price < ${priceRange.max}` : sql``}
  `;

  // Every hit, not only this page's, so "13 viner" shows them all
  const [{ count }] = await sql<{ count: number }[]>`
    select count(*)::int as count from products p ${where}
  `;
  const totalPages = Math.ceil(count / PER_PAGE);

  // page=abc, page=0 or a page after the last one, like page=99.
  // With no hits at all there is still a page 1, which says so.
  const page = parsedPage.success ? parsedPage.data : 0;
  const pageExists = page >= 1 && page <= Math.max(totalPages, 1);

  // One page of wines: PER_PAGE of them, after the earlier pages' wines
  const wines = pageExists
    ? await sql<ProductCardWine[]>`
        select p.id, p.slug, p.name, p.type, p.country, p.vintage, p.price, p.stock, p.image_url,
               pr.name as producer
        from products p
        join producers pr on pr.id = p.producer_id
        ${where}
        ${
          filters.sort === "pris-asc"
            ? sql`order by p.price, p.name`
            : filters.sort === "pris-desc"
              ? sql`order by p.price desc, p.name`
              : sql`order by p.name`
        }
        limit ${PER_PAGE} offset ${(page - 1) * PER_PAGE}
      `
    : [];

  // The logged-in customer's favorites, so their hearts are filled in
  const favoriteIds = await getFavoriteIds();

  // The choices in the drop-downs for country and grape
  const countryRows = await sql<{ country: string }[]>`
    select distinct country from products order by country
  `;
  const grapeRows = await sql<{ grape: string }[]>`
    select distinct grape from products where grape is not null order by grape
  `;
  const countries = countryRows.map((row) => row.country);
  const grapes = grapeRows.map((row) => row.grape);

  // Only ?typ= changes the heading: "Rött" instead of "Alla viner"
  const typeLabel = WINE_TYPES.find((type) => type.value === filters.typ)?.label;
  const chips = activeChips(filters, countries, grapes);

  // The drop-downs use defaultValue, which React only sets when a field is
  // created. A link in the header (or "Rensa") changes the URL without a new
  // page, so the old fields would keep the old choice. A new key when the
  // filters change makes React build the forms again, with the right choices.
  const formKey = JSON.stringify(filters);

  // With ?typ= the list gets the type's accent colour (buttons, focus rings,
  // "Bara X kvar", the page links). Without it the accent stays anthracite,
  // and each card has its own wine's colour.
  return (
    <div style={accentStyle(filters.typ)}>
      <h1 className="mt-10 page-title">{typeLabel ?? "Alla viner"}</h1>
      <p className="mt-4 text-muted">
        Handplockade viner från passionerade producenter. Vilket blir ditt?
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <WineFilters key={formKey} filters={filters} countries={countries} grapes={grapes} />

        <div>
          <p>{count === 1 ? "1 vin" : `${count} viner`}</p>

          <SortForm key={formKey} filters={filters} />

          {chips.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-3">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <Link
                    href={urlWithout(filters, chip.key)}
                    aria-label={`Ta bort filtret ${chip.label}`}
                    className="flex items-center gap-3 rounded-md border border-line bg-sand px-4 py-2 text-sm"
                  >
                    {chip.label}
                    <span aria-hidden="true">✕</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {!pageExists ? (
            <PageNotFound href={pageUrl(filters, 1)} />
          ) : wines.length === 0 ? (
            <div className="mt-10">
              <p className="font-semibold text-3xl">Inga viner matchar dina filter</p>
              <Link href="/viner" className="mt-4 inline-block underline">
                Rensa filtren
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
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
          )}

          {pageExists && totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={totalPages}
              pageUrl={(number) => pageUrl(filters, number)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// The sort order is its own small GET form, so it can be changed even when the
// filter panel is folded up on mobile. The hidden fields keep the filters.
function SortForm({ filters }: { filters: Filters }) {
  const keep = ["typ", "land", "druva", "pris"] as const;

  return (
    <form action="/viner" method="get" className="mt-4 flex gap-3">
      {keep.map((key) =>
        filters[key] ? <input key={key} type="hidden" name={key} value={filters[key]} /> : null,
      )}
      <select
        name="sort"
        defaultValue={filters.sort}
        aria-label="Sortera"
        className="field w-full"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button type="submit" className="btn-secondary">
        Sortera
      </button>
    </form>
  );
}

// One chip per active filter, with the text the customer sees.
// The sort order is not a filter, so it gets no chip.
function activeChips(filters: Filters, countries: string[], grapes: string[]) {
  const chips: { key: keyof Filters; label: string }[] = [];

  if (filters.typ) {
    const label = WINE_TYPES.find((type) => type.value === filters.typ)?.label ?? filters.typ;
    chips.push({ key: "typ", label });
  }
  if (filters.land) {
    const label = countries.find((country) => country.toLowerCase() === filters.land) ?? filters.land;
    chips.push({ key: "land", label });
  }
  if (filters.druva) {
    const label = grapes.find((grape) => grape.toLowerCase() === filters.druva) ?? filters.druva;
    chips.push({ key: "druva", label });
  }
  if (filters.pris) {
    const label = PRICE_RANGES.find((range) => range.value === filters.pris)?.label ?? filters.pris;
    chips.push({ key: "pris", label });
  }
  return chips;
}
