# Products (P)

## 04: See all wines
**Owner:** Products   **User stories:** P1   **Blocked by:** 01

### What to build
A visitor sees all wines as cards on `/wines`, sorted by name, and can click through to a wine. The ticket builds the touchpoint `ProductCard`: image, country, type, vintage (or "Non-vintage"), name, producer and price, in the mockup's style. A and O later add their buttons to the card (agreed in the touchpoints). On mobile the grid has one column, on desktop three to four.

### Acceptance criteria
- [ ] `/wines` shows all wines as cards with image, country, type, vintage, name, producer and price
- [ ] A click on a card opens `/wines/[slug]` for that wine
- [ ] The list is sorted by name A–Z
- [ ] Error case: a wine without a vintage shows "Non-vintage" on the card

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 06: Filter, sort and search
**Owner:** Products   **User stories:** P2   **Blocked by:** 04

### What to build
A visitor can narrow the list on `/wines` by wine type, country, grape and price, sort it and search. Everything is in the URL, so a filtered list can be shared as a link and works without JavaScript. The page shows the number of hits, chips for active filters and "Clear". On mobile the filter panel folds up under the heading "Filter".

### Acceptance criteria
- [ ] `/wines?type=rott` shows only red wines, and the heading becomes "Red"
- [ ] `/wines?country=frankrike&price=150-250` shows only French wines for 150–250 SEK
- [ ] The price ranges are under 100, 100–150, 150–250, 250–500 and 500+
- [ ] `/wines?grape=…` shows only wines with that grape
- [ ] `/wines?sort=price-asc` and `sort=price-desc` sort by price; without `sort` the list is sorted by name A–Z
- [ ] `/wines?q=rioja` shows wines whose name, producer, grape or food pairing contains "rioja"
- [ ] The page shows the number of hits, one chip per active filter (a click removes just that filter) and the link "Clear" to `/wines`
- [ ] Error case: filters with no hits show "No wines match your filters" and a link that clears the filters

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 07: The product page
**Owner:** Products   **User stories:** P3   **Blocked by:** 01

### What to build
A visitor opens a wine on `/wines/[slug]` and sees everything about it, in the mockup's style: country and region, name, producer and vintage, description, grape, volume and alcohol, price, taste bars and food pairing. Fields without a value are hidden. The page shows the average rating and the number of reviews, and has a title in the tab for search engines. O adds "Add to cart" in 11, A adds the heart in 17 and the reviews come in 09.

### Acceptance criteria
- [ ] `/wines/[slug]` shows country and region, name, producer, vintage, description, grape, volume, alcohol, price and food pairing
- [ ] Body, sweetness, tannin and acidity are shown as bars with five steps, one per filled-in value
- [ ] Fields without a value are not shown
- [ ] The page title in the tab is "<wine name> <vintage> | Korka Upp"
- [ ] The page shows the average rating with one decimal and the number of reviews, or no rating if the wine has no reviews
- [ ] Error case: `/wines/does-not-exist` responds `404`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 08: The home page
**Owner:** Products   **User stories:** P4   **Blocked by:** 04

### What to build
A visitor is met by the home page from the mockup: a hero with a search field and "Explore all wines", the seven types as circles, the four most recently added wines as cards, the two collection cards and the section "A good story in every bottle". The texts about free shipping are removed.

### Acceptance criteria
- [ ] `/` shows a hero with a search field; a search for "rioja" leads to `/wines?q=rioja`
- [ ] The seven types are shown as circles that link to `/wines?type=…`
- [ ] The four most recently added wines are shown as cards, and "See all wines" leads to `/wines`
- [ ] The card "Big reds. Small prices." leads to `/wines?type=rott&price=100-150`
- [ ] The card "Good wines. Glowing evenings." leads to `/wines?q=grill`
- [ ] Error case: a collection link with no hits shows "No wines match your filters" on `/wines`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 09: Review a wine
**Owner:** Products   **User stories:** P5   **Blocked by:** 02, 03, 07

### What to build
A logged-in customer who has bought a wine can give it a rating 1–5 and an optional text on the product page, and the review shows up right away under "Reviews". Others see an explanation instead of the form: logged-out visitors are asked to log in, and logged-in customers who haven't bought the wine are told they need to buy it first. The server checks the purchase with `hasPurchased()` and that the customer hasn't already reviewed the wine.

### Acceptance criteria
- [ ] A customer who has bought the wine sees a form with a rating 1–5 and an optional text (max 1,000 characters)
- [ ] `POST /api/reviews` with a valid rating responds `201`, and the review shows up right away on the product page with first name and date, newest first
- [ ] A logged-out visitor sees "Log in to write a review" and a button to `/login`
- [ ] A logged-in customer who hasn't bought the wine sees "Buy the wine to be able to review it."
- [ ] Error case: `POST /api/reviews` for a wine the customer hasn't bought responds `403`
- [ ] Error case: a second review of the same wine responds `409`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 10: My reviews
**Owner:** Products   **User stories:** P6   **Blocked by:** 02, 05

### What to build
A logged-in customer sees all their reviews on `/account/reviews`, with the account menu from 05. The page checks the login itself.

### Acceptance criteria
- [ ] `/account/reviews` shows the customer's reviews with the wine's name (a link to the wine), rating, text and date, newest first
- [ ] Without reviews the page shows "You haven't reviewed any wine yet"
- [ ] Error case: a logged-out visitor is sent to `/login`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
