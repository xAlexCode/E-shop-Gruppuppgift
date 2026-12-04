# Products (P)

## 04: See all wines
**Lottie:** Products   **User stories:** P1   **Blocked by:** 01

### What to build
A visitor sees all wines as cards on `/viner`, sorted by name, and can click through to a wine. The ticket builds the touchpoint `ProductCard`: image, country, type, vintage (or "Utan årgång"), name, producer and price, in the mockup's style. A and O later add their buttons to the card (agreed in the touchpoints). On mobile the grid has one column, on desktop three to four.

### Acceptance criteria
- [x] `/viner` shows all wines as cards with image, country, type, vintage, name, producer and price
- [x] A click on a card opens `/viner/[slug]` for that wine
- [x] The list is sorted by name A–Ö
- [x] Error case: a wine without a vintage shows "Utan årgång" on the card

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 06: Filter, sort and search
**Lottie:** Products   **Branch:** `06-filter-sort and-search`   **Date:** 2026-11-30

### What to build
A visitor can narrow the list on `/viner` by wine type, country, grape and price, sort it and search. Everything is in the URL, so a filtered list can be shared as a link and works without JavaScript. The page shows the number of hits, chips for active filters and "Rensa". On mobile the filter panel folds up under the heading "Filter".

### Acceptance criteria
- [x] `/viner?typ=rott` shows only red wines, and the heading becomes "Rött"
- [x] `/viner?land=frankrike&pris=150-250` shows only French wines for 150–250 kr
- [x] The price ranges are under 100, 100–150, 150–250, 250–500 and 500+
- [x] `/viner?druva=…` shows only wines with that grape
- [x] `/viner?sort=pris-asc` and `sort=pris-desc` sort by price; without `sort` the list is sorted by name A–Ö
- [x] `/viner?q=rioja` shows wines whose name, producer, grape or food pairing contains "rioja"
- [x] The page shows the number of hits, one chip per active filter (a click removes just that filter) and the link "Rensa" to `/viner`
- [x] Error case: filters with no hits show "Inga viner matchar dina filter" and a link that clears the filters

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 07: The product page
**Lottie:** Products   **Branch:** `07-product-page`   **Date:** 2026-12-01

### What to build
A visitor opens a wine on `/viner/[slug]` and sees everything about it, in the mockup's style: country and region, name, producer and vintage, description, grape, volume and alcohol, price, taste bars and food pairing. Fields without a value are hidden. The page shows the average rating and the number of reviews, and has a title in the tab for search engines. O adds "Lägg i varukorg" in 11, A adds the heart in 17 and the reviews come in 09.

### Acceptance criteria
- [x] `/viner/[slug]` shows country and region, name, producer, vintage, description, grape, volume, alcohol, price and food pairing
- [x] Body, sweetness, tannin and acidity are shown as bars with five steps, one per filled-in value
- [x] Fields without a value are not shown
- [x] The page title in the tab is "<wine name> <vintage> | Korka Upp"
- [x] The page shows the average rating with one decimal and the number of reviews, or no rating if the wine has no reviews
- [x] Error case: `/viner/finns-inte` responds `404`

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 08: The home page
**Lottie:** Products   **Branch:** `08-home-page`   **Date:** 2026-12-01

### What to build
A visitor is met by the home page from the mockup: a hero with a search field and "Utforska alla viner", the seven types as circles, the four most recently added wines as cards, the two collection cards and the section "En god historia i varje flaska". The texts about free shipping are removed.

### Acceptance criteria
- [x] `/` shows a hero with a search field; a search for "rioja" leads to `/viner?q=rioja`
- [x] The seven types are shown as circles that link to `/viner?typ=…`
- [x] The four most recently added wines are shown as cards, and "Se alla viner" leads to `/viner`
- [x] The card "Stora röda. Små priser." leads to `/viner?typ=rott&pris=100-150`
- [x] The card "Goda viner. Glödande kvällar." leads to `/viner?q=grill`
- [x] Error case: a collection link with no hits shows "Inga viner matchar dina filter" on `/viner`

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 09: Review a wine
**Owner:** Products   **User stories:** P5   **Blocked by:** 02, 03, 07

### What to build
A logged-in customer who has bought a wine can give it a rating 1–5 and an optional text on the product page, and the review shows up right away under "Omdömen". Others see an explanation instead of the form: logged-out visitors are asked to log in, and logged-in customers who haven't bought the wine are told they need to buy it first. The server checks the purchase with `hasPurchased()` and that the customer hasn't already reviewed the wine.

### Acceptance criteria
- [x] A customer who has bought the wine sees a form with a rating 1–5 and an optional text (max 1,000 characters)
- [x] `POST /api/reviews` with a valid rating responds `201`, and the review shows up right away on the product page with first name and date, newest first
- [x] A logged-out visitor sees "Logga in för att skriva ett omdöme" and a button to `/logga-in`
- [x] A logged-in customer who hasn't bought the wine sees "Köp vinet för att kunna recensera det."
- [x] Error case: `POST /api/reviews` for a wine the customer hasn't bought responds `403`
- [x] Error case: a second review of the same wine responds `409`

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 10: My reviews
**Owner:** Products   **User stories:** P6   **Blocked by:** 02, 05

### What to build
A logged-in customer sees all their reviews on `/konto/recensioner`, with the account menu from 05. The page checks the login itself.

### Acceptance criteria
- [x] `/konto/recensioner` shows the customer's reviews with the wine's name (a link to the wine), rating, text and date, newest first
- [x] Without reviews the page shows "Du har inte recenserat något vin än"
- [x] Error case: a logged-out visitor is sent to `/logga-in`

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 20: Stock check and decrease

**Owner:** Products **User stories:** P8 **Blocked by:** 19

### What to build

The two touchpoints Orders needs for the stock. `checkStock(items)` takes the cart's `[{ productId, quantity }]` and returns `null` when the database has enough of every wine, otherwise `{ name, stock }` for the first wine that hasn't; `POST /api/orders` uses it for `409` in 24. `decreaseStock(transaction, orderId)` runs inside the webhook's transaction in 26: it lowers each wine on the order by its quantity, never below 0, logs a wine that sold out while the customer paid, and returns the order's product ids. Neither has a route or a page, so the test calls them directly with its own `test-…` wine and order; the shop's wines are never changed.

### Acceptance criteria

- [x] `checkStock()` returns `null` when every wine has enough bottles
- [x] `decreaseStock()` lowers a test wine with stock 5 to 3 for an order with two bottles, and returns the wine's id
- [x] A test wine with stock 1 and an order with two bottles ends at 0, never below, and the oversale is logged
- [x] Error case: `checkStock()` returns the wine's name and stock when the quantity is higher than the stock

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 23: Algolia sync and admin route

**Owner:** Products **User stories:** P9 **Blocked by:** 19

### What to build

Every wine is in Algolia, and there is a safe way to send them again. Only the Algolia adapter talks to Algolia, with time limits (2 s to connect, 3 s to search, 5 s to write). The index has each wine's id, name, producer, grape, food pairing, type, country, price and stock; name, producer, grape and food pairing are searchable. `syncAllProducts()` reads every wine from the database and sends it to Algolia, and running it again overwrites instead of adding duplicates. It runs from `npm run sync:search` (Node 24 runs the TypeScript file directly, no new package) and from `POST /api/admin/sync-search`, which only the logged-in account with the email `ADMIN_EMAIL` may call. The ticket also builds `search(q, page)` (6 per page, returns `{ productIds, page, totalPages }`), which 29 uses, and the touchpoint `syncStock(productIds)`, which the webhook uses in 26: it sends the database's stock for those wines, and only updates wines that already are in Algolia, so a test wine never ends up there.

### Acceptance criteria

- [x] `npm run sync:search` sends every wine to Algolia, and the Algolia dashboard shows them with their stock
- [x] Running it a second time gives the same number of records, no duplicates
- [x] `POST /api/admin/sync-search` logged in as `ADMIN_EMAIL` responds `200` with the number of wines
- [x] When Algolia doesn't answer, the route responds `503`
- [x] Error case: without a login the route responds `401`, and logged in as the test customer `403`

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 28: Sold out on cards and the product page

**Owner:** Products **User stories:** P8 **Blocked by:** 19

### What to build

A visitor sees right away when a wine is sold out, and can't put it in the cart. A wine with stock 0 shows "Slutsåld" on its card (on `/`, `/viner` and `/favoriter`) and on `/viner/[slug]`, and its "Lägg i varukorg" is disabled. On the product page the quantity field allows at most the stock, and at most 12. `AddToCartButton` is Orders' (11): Products adds the `stock` prop and the disabled state, as agreed in the touchpoints. Design ticket D3 changes the same button: merge D3 first and rebase before starting.

### Acceptance criteria

- [ ] The wine with stock 0 shows "Slutsåld" on its card on `/viner` and on `/viner/[slug]`, and "Lägg i varukorg" is disabled
- [ ] A wine with stock shows "Lägg i varukorg" as before
- [ ] The quantity field on the product page of the wine with stock 2 goes no higher than 2
- [ ] Error case: clicking the disabled button on a sold-out wine doesn't change the cart

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 29: Search page with pages

**Owner:** Products **User stories:** P7, P4 **Blocked by:** 23

### What to build

A visitor searches the range on `/sok` and pages through the hits. The page reads `q` and `page` from the URL with Zod, asks `search()` for the wines' ids, and shows the wines from the database as cards in Algolia's order, 6 per page, so the price and stock are always right. Under the hits are Föregående, Nästa and "Sida X av Y", as plain links that keep `q`; the search field is filled in with `q`, and a new search starts on page 1. Without a search term the page shows every wine. The search field in the header and the hero, and the collection card "Goda viner. Glödande kvällar.", lead to `/sok`; `/viner` loses `?q=` and keeps its filters and sorting. The header is everyone's (01): tell the group when it changes.

### Acceptance criteria

- [ ] The search field in the header and in the hero leads to `/sok?q=…`, and "Goda viner. Glödande kvällar." to `/sok?q=grill`
- [ ] `/sok?q=grill` shows 6 wines, "Sida 1 av 2" and Nästa; Nästa leads to `/sok?q=grill&page=2`, which shows Föregående and keeps "grill" in the search field
- [ ] Föregående isn't shown on the first page, and Nästa isn't shown on the last
- [ ] `/sok` without a search term shows every wine, 6 per page
- [ ] A search with no hits shows "Inga viner matchar "…"" and a link to `/viner`; a search term over 100 characters shows "Sökordet är för långt"
- [ ] When Algolia doesn't answer, `/sok` responds `200` and shows "Sökningen fungerar inte just nu." and a link to `/viner`
- [ ] Error case: `/sok?q=grill&page=99` or `page=abc` shows "Sidan finns inte" and the link "Till första sidan"

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass
