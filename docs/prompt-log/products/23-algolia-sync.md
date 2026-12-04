# 23: Algolia sync and admin route

**Owner:** Products/Lottie   **Branch:** `23-algolia-sync`   **Date:** 2026-12-04

## Prompts
Translated from Swedish.

1. "We're building ticket 23 'Algolia sync and admin route' in docs/tickets/products.md. Read the ticket, P7 and P9 in docs/PRD.md, the row for POST /api/admin/sync-search in the route table, lib/search.ts (the empty functions from ticket 19), lib/stock.ts and how other routes check the login. I have filled in ALGOLIA_APP_ID, ALGOLIA_WRITE_KEY, ALGOLIA_INDEX_NAME and ADMIN_EMAIL in .env. Don't open the file. Build all three functions in lib/search.ts and keep the names and types exactly, since the others already call them. Only that file may import algoliasearch. Set the time limits from the ticket (2 s connect, 3 s search, 5 s write). Use the wine's id as Algolia's objectID, so a new run overwrites instead of creating duplicates. Set the searchable fields according to the ticket. npm run sync:search should run with Node 24 without a new package. Check that the imports work outside Next.js: @/ paths and file extensions aren't resolved by Node itself, and .env must be loaded, for example with node --env-file=.env. Say in the plan how you solve it. The tests must not put test wines in Algolia. Explain in the plan how you test 200, 401, 403 and 503, and what can only be checked by hand. Show the plan and wait for my OK."
   - Answer/result: A plan with `lib/search.ts`, the route, `scripts/sync-search.ts`, a test file and two lines in shared files: a `sync:search` script in `package.json` and `allowImportingTsExtensions` in `tsconfig.json`, so `lib/search.ts` can import `./db.ts` and Node can run it. Tests for 401 and 403 only, since both stop before Algolia; 200 and 503 by hand. The AI asked for an OK on the shared files and suggested a `test-%` filter in `syncAllProducts()`.
2. "OK on everything, with two choices: Yes, change package.json and tsconfig.json. I'll tell the group. Yes, keep the test-% filter in syncAllProducts(), so test wines never end up in Algolia. Write why in a comment. Break the code by removing the 401 check instead of the admin check, so the test never calls Algolia. You may run npm run sync:search once when everything else is done."
   - Answer/result: Built everything. Without the 401 check the test got `500` instead of `401`; the code was restored. `npm run sync:search` sent 40 wines to Algolia.

## What we built
- `lib/search.ts`, the Algolia adapter and the only file that imports `algoliasearch`, with the time limits 2 s to connect, 3 s to search and 5 s to write:
  - `syncAllProducts()` sends every wine (id, name, producer, grape, food pairing, type, country, price, stock) with its id as `objectID`, sets name, producer, grape and food pairing as searchable, and returns the number of wines.
  - `syncStock(productIds)` sends the database's stock for those wines, with `createIfNotExists: false`, so only wines already in Algolia are updated.
  - `search(q, page)` returns `{ productIds, page, totalPages }`, 6 per page, with `page` starting at 1 as in the URL.
- `POST /api/admin/sync-search`: `401` without a login, `403` for an account that isn't `ADMIN_EMAIL`, `200 { count }`, and `503` when Algolia doesn't answer.
- `npm run sync:search`, which runs `scripts/sync-search.ts` with Node 24 directly.
- `tests/sync-search.test.ts`: `401` and `403`.

## Problems and how we solved them
- Node can't resolve `@/lib/db` or `./db` without an extension → `lib/search.ts` and the script import `./db.ts` with its extension, which TypeScript allows with `allowImportingTsExtensions` (we already have `noEmit`). Next and Vitest handle `.ts` imports as they are.
- Node doesn't read `.env` → `node --env-file=.env` in the script line.
- Node warns that `package.json` has no `"type"` → `--disable-warning=MODULE_TYPELESS_PACKAGE_JSON`, instead of changing the type for the whole project.
- The script never ended while the database connection was open → `sql.end()` in `finally`.

## Our own decisions
- `syncAllProducts()` skips `test-…` wines. They only exist while a test runs, and nothing would remove them from Algolia.
- The admin check compares emails in lowercase, since Supabase saves emails that way.
- The code was broken by removing the 401 check, not the admin check, so the test never calls Algolia.
- 200 and 503 are checked by hand: the tests don't have the admin password, and 503 needs a wrong key in `.env`.

## Check
- [ ] `npm test` passes: 89 of 93 passed. The 2 tests in tests/sync-search.test.ts passed. The tests for ticket 21 (tests/order-confirmation-email.test.ts) failed with "Resend answered 401", which points at `RESEND_API_KEY` in `.env` and not at this ticket. On the first run, 2 more tests in another file failed, but the second run didn't show which.
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] `npm run sync:search` ran with Node 24: "Sent 40 wines to Algolia"
- [ ] Checked by hand: `200 { count: 40 }` as `ADMIN_EMAIL`, `503` with a wrong `ALGOLIA_APP_ID`, a second `npm run sync:search` gives 40 records in the Algolia dashboard, no duplicates
- [x] Test seen failing: without the 401 check the route responded `500` instead of `401`. The code was restored.
