# Fix: the filter fields keep the old choice

**Owner:** Products/Lottie   **Branch:** `fix-filter-form-reset`   **Date:** 2026-12-02

A bug from ticket 06, found while writing the design tickets.

## Prompts
Translated from Swedish.

1. "Fix the bug you found in ticket 06: the drop-downs in components/WineFilters.tsx and the sorting in app/viner/page.tsx use defaultValue, so they keep the old choice when you navigate to another filtering via the menu or after 'Rensa'. Give the filter form and the sort form a key built from the current filters, so that React creates new fields when the URL changes. Show the plan first and say whether it can be tested with a page test or only by hand."
   - Answer/result: A plan. Only `app/viner/page.tsx` changes: `key={JSON.stringify(filters)}` on `<WineFilters>` and `<SortForm>`. No new Vitest test (see below); a check in headless Chrome before and after instead.
2. "OK, go. The key on the components in app/viner/page.tsx is good. … Create a short prompt log for the fix … Commit but don't push."
   - Answer/result: The fix, the check before and after, and this log.

## The bug
The drop-downs ("Vintyp", "Land", "Pris", "Druva" and the sorting) use `defaultValue`. React only uses it when it creates a field. The type links in the header and "Rensa" are `<Link>`s: Next.js changes the URL and renders the page again without loading a new page, so React keeps the old fields. The heading, the chips and the wines changed, but the drop-downs still showed the old choice. A click on "Visa viner" then sent the old filter again.

The fix: the forms get `key={JSON.stringify(filters)}` in `app/viner/page.tsx`. When the filters change, the key changes, and React builds the forms again, so `defaultValue` applies to the new fields.

## Why a page test can't show it
A page test fetches `/viner?typ=…` as new HTML from the server. In that HTML the right option is always `selected`, with or without the bug. The bug only happens in the browser, when React keeps the fields during a navigation inside the page. A page test would pass even with the bug, so it can never fail and proves nothing. The key itself isn't in the HTML either. So no new Vitest test; the existing filter tests still pass.

## The check before and after
The AI used a small script outside the project (in its scratchpad, not committed). It controls headless Chrome, sets `age_ok=1`, clicks the real links and reads what the fields show.

| Case | Before the fix | After the fix |
|---|---|---|
| `/viner?typ=orange`, then "Alkoholfritt" in the header | heading "Alkoholfritt", chip "Alkoholfritt", but **Vintyp: orange** | Vintyp: alkoholfritt |
| `/viner?typ=orange`, then "Rensa" | heading "Alla viner", no chips, but **Vintyp: orange** | Vintyp: Alla typer |
| `/viner?sort=pris-asc`, then "Alla viner" in the header | URL `/viner`, but **sorting: Pris, lägst först** | sorting: Namn A–Ö |

## Our own decisions
- The key is on the components in `app/viner/page.tsx`, not on the `<form>` inside, so `WineFilters.tsx` doesn't change.
- A side effect: on mobile, the folded-out filter panel closes when the filters change through a link, since its checkbox is built again too. That's fine, since the filters have changed.

## Check
- [x] `npm test` passes (73 tests in 18 files)
- [x] `npm run build` passes (the font warning from ticket D1)
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: Orange → "Alkoholfritt" in the header, Orange → "Rensa", and sorting by price → "Alla viner"; the fields showed the right choice every time
- [x] The bug seen before the fix, and gone after: see the table above. No Vitest test can fail on this bug (see above).
