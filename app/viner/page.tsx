import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import sql from "@/lib/db";
import ProductCard, { type ProductCardWine } from "@/components/ProductCard";
import WineFilters from "@/components/WineFilters";
import { getFavoriteIds } from "@/lib/favorites";
import { WINE_TYPES } from "@/lib/wine-types";
import {
  PRICE_RANGES,
  SORT_OPTIONS,
  readFilters,
  urlWithout,
  type WineFilters as Filters,
} from "@/lib/wine-filters";

export const metadata: Metadata = {
  title: "Alla viner",
};

// The breadcrumbs and the intro are static. Everything that depends on the URL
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

      <p className="mt-10 text-xs uppercase tracking-widest text-wine">Hitta din nästa favorit</p>

      <Suspense fallback={<p className="mt-10 text-muted">Hämtar viner…</p>}>
        <WineList searchParams={props.searchParams} />
      </Suspense>
    </section>
  );
}

async function WineList({ searchParams }: Pick<PageProps<"/viner">, "searchParams">) {
  const filters = readFilters(await searchParams);

  // The price range's limits, e.g. 150 and 250 for ?pris=150-250
  const priceRange = PRICE_RANGES.find((range) => range.value === filters.pris);
  const search = `%${filters.q}%`;

  // Each filter adds one condition, or nothing (sql``) when it isn't set.
  // The values always go in as ${…}, so they can't change the query.
  const wines = await sql<ProductCardWine[]>`
    select p.id, p.slug, p.name, p.type, p.country, p.vintage, p.price, p.image_url,
           pr.name as producer
    from products p
    join producers pr on pr.id = p.producer_id
    where true
      ${filters.typ ? sql`and p.type = ${filters.typ}` : sql``}
      ${filters.land ? sql`and lower(p.country) = ${filters.land}` : sql``}
      ${filters.druva ? sql`and lower(p.grape) = ${filters.druva}` : sql``}
      ${priceRange ? sql`and p.price >= ${priceRange.min}` : sql``}
      ${priceRange?.max ? sql`and p.price < ${priceRange.max}` : sql``}
      ${
        filters.q
          ? sql`and (p.name ilike ${search} or pr.name ilike ${search}
                     or p.grape ilike ${search} or p.food_pairing ilike ${search})`
          : sql``
      }
    ${
      filters.sort === "pris-asc"
        ? sql`order by p.price, p.name`
        : filters.sort === "pris-desc"
          ? sql`order by p.price desc, p.name`
          : sql`order by p.name`
    }
  `;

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

  return (
    <>
      <h1 className="mt-3 page-title">{typeLabel ?? "Alla viner"}</h1>
      <p className="mt-4 text-muted">
        Handplockade viner från passionerade producenter. Vilket blir ditt?
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <WineFilters key={formKey} filters={filters} countries={countries} grapes={grapes} />

        <div>
          <p>{wines.length === 1 ? "1 vin" : `${wines.length} viner`}</p>

          <SortForm key={formKey} filters={filters} />

          {chips.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-3">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <Link
                    href={urlWithout(filters, chip.key)}
                    aria-label={`Ta bort filtret ${chip.label}`}
                    className="flex items-center gap-3 border border-line bg-sand px-4 py-2 text-sm"
                  >
                    {chip.label}
                    <span aria-hidden="true">✕</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {wines.length === 0 ? (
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
        </div>
      </div>
    </>
  );
}

// The sort order is its own small GET form, so it can be changed even when the
// filter panel is folded up on mobile. The hidden fields keep the filters.
function SortForm({ filters }: { filters: Filters }) {
  const keep = ["typ", "land", "druva", "pris", "q"] as const;

  return (
    <form action="/viner" method="get" className="mt-4 flex gap-3">
      {keep.map((key) =>
        filters[key] ? <input key={key} type="hidden" name={key} value={filters[key]} /> : null,
      )}
      <select
        name="sort"
        defaultValue={filters.sort}
        aria-label="Sortera"
        className="w-full border border-line bg-white px-4 py-3"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <button type="submit" className="border border-ink px-4 py-3">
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
  if (filters.q) {
    chips.push({ key: "q", label: `Sök: ${filters.q}` });
  }

  return chips;
}
