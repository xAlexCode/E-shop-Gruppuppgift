import { WINE_TYPES } from "@/lib/wine-types";

// The price ranges on /viner. `value` is used in the URL (?pris=150-250).
// The lower limit is included, the upper is not: 150 kr is in 150-250.
// The last range has no upper limit (max: null).
export const PRICE_RANGES = [
  { value: "0-100", label: "Under 100 kr", min: 0, max: 100 },
  { value: "100-150", label: "100–150 kr", min: 100, max: 150 },
  { value: "150-250", label: "150–250 kr", min: 150, max: 250 },
  { value: "250-500", label: "250–500 kr", min: 250, max: 500 },
  { value: "500-", label: "500 kr och mer", min: 500, max: null },
];

// The sort orders. Without ?sort= the list is sorted by name A–Ö.
export const SORT_OPTIONS = [
  { value: "", label: "Namn A–Ö" },
  { value: "pris-asc", label: "Pris, lägst först" },
  { value: "pris-desc", label: "Pris, högst först" },
];

// The filters read from the URL. An empty string means "not set".
export type WineFilters = {
  typ: string;
  land: string;
  druva: string;
  pris: string;
  sort: string;
};

type SearchParams = { [key: string]: string | string[] | undefined };

// A parameter can appear twice in the URL (?typ=rott&typ=vitt). Then we use the first.
function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

// Turns the raw URL parameters into filters. Values we don't know are ignored,
// so /viner?typ=ol shows all wines instead of an error. ?q= is ignored too:
// the free-text search is on /sok since stage 2 (ticket 29).
export function readFilters(searchParams: SearchParams): WineFilters {
  const typ = first(searchParams.typ);
  const pris = first(searchParams.pris);
  const sort = first(searchParams.sort);

  return {
    typ: WINE_TYPES.some((type) => type.value === typ) ? typ : "",
    land: first(searchParams.land).trim().toLowerCase(),
    druva: first(searchParams.druva).trim().toLowerCase(),
    pris: PRICE_RANGES.some((range) => range.value === pris) ? pris : "",
    sort: sort === "pris-asc" || sort === "pris-desc" ? sort : "",
  };
}

// The URL for the same filters without one of them. Used by the chips:
// the chip for land on /viner?typ=rott&land=frankrike links to /viner?typ=rott.
export function urlWithout(filters: WineFilters, key: keyof WineFilters): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (name !== key && value !== "") {
      params.set(name, value);
    }
  }
  const query = params.toString();
  return query ? `/viner?${query}` : "/viner";
}

// How many wines /viner shows per page. 12 fills whole rows with 1, 2 or 3 columns.
export const PER_PAGE = 12;

// The URL for a page with the same filters: the filters first, then page.
// page is left out when it is 1, so page 1 of the red wines is /viner?typ=rott.
export function pageUrl(filters: WineFilters, page: number): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value !== "") {
      params.set(name, value);
    }
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return query ? `/viner?${query}` : "/viner";
}
