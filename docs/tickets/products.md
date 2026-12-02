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
