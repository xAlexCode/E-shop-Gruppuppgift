import Link from "next/link";
import type { ReactNode } from "react";
import { WINE_TYPES } from "@/lib/wine-types";
import { PRICE_RANGES, type WineFilters as Filters } from "@/lib/wine-filters";

type Props = {
  filters: Filters;
  countries: string[];
  grapes: string[];
};

// The filter panel on /viner: a plain GET form, so the browser itself turns the
// fields into /viner?typ=…&land=… and it works without JavaScript.
//
// On mobile the panel folds up under "Filter". That is done with a hidden
// checkbox and its <label>: a click on the label ticks the box, and
// `peer-checked:block` shows the panel. On desktop `lg:block` always shows it.
// This only uses plain CSS selectors, so it works the same in every browser
// (a closed <details> can't be opened with CSS in every browser).
export default function WineFilters({ filters, countries, grapes }: Props) {
  return (
    <aside>
      <input type="checkbox" id="filter-toggle" className="peer sr-only" />
      <label
        htmlFor="filter-toggle"
        className="flex cursor-pointer items-center justify-between border border-line px-4 py-3 font-display tracking-[0.02em] text-2xl peer-focus-visible:outline-2 lg:hidden"
      >
        Filter
        <span aria-hidden="true" className="font-sans text-base">+</span>
      </label>

      <div className="hidden pt-6 peer-checked:block lg:block lg:pt-0">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display tracking-[0.02em] text-3xl">Filtrera</h2>
          <Link href="/viner" className="text-sm underline">
            Rensa
          </Link>
        </div>

        <form action="/viner" method="get" className="mt-6 space-y-6">
          <FilterSelect label="Vintyp" name="typ" value={filters.typ} allLabel="Alla typer">
            {WINE_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect label="Land" name="land" value={filters.land} allLabel="Alla länder">
            {countries.map((country) => (
              <option key={country} value={country.toLowerCase()}>
                {country}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect label="Pris" name="pris" value={filters.pris} allLabel="Alla priser">
            {PRICE_RANGES.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect label="Druva" name="druva" value={filters.druva} allLabel="Alla druvor">
            {grapes.map((grape) => (
              <option key={grape} value={grape.toLowerCase()}>
                {grape}
              </option>
            ))}
          </FilterSelect>

          {/* The search and the sort order stay when the filters change */}
          {filters.q && <input type="hidden" name="q" value={filters.q} />}
          {filters.sort && <input type="hidden" name="sort" value={filters.sort} />}

          <button type="submit" className="w-full bg-wine px-4 py-3 text-white">
            Visa viner
          </button>
        </form>
      </div>
    </aside>
  );
}

// One drop-down with a label. The first option, "Alla …", has the value ""
// and means the filter isn't used.
function FilterSelect({
  label,
  name,
  value,
  allLabel,
  children,
}: {
  label: string;
  name: string;
  value: string;
  allLabel: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm">{label}</span>
      <select
        name={name}
        defaultValue={value}
        className="mt-2 block w-full border border-line bg-white px-4 py-3"
      >
        <option value="">{allLabel}</option>
        {children}
      </select>
    </label>
  );
}
