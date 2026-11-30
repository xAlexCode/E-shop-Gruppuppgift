# PRD: Korka Upp

## The product

Korka Upp is a Swedish online wine shop for private customers, from beginners to enthusiasts. The customer finds a wine among about 40 wines with filters, search and a clear taste profile, puts it in the cart and orders, with or without an account. With an account the customer saves favourites, sees their orders and reviews wines they have bought.

The shop itself is in Swedish: the routes and every text the customer sees (in quotes below) stay in Swedish.

## Users

| Who | What they can do |
|---|---|
| Visitor (guest) | Answer the age question, see and filter wines, search, open a wine, add to the cart, order as a guest and see their order confirmation through the link |
| Logged-in customer | Everything a guest can, plus: see their profile, their order history, their favourites and their reviews, save favourites, and review wines they have bought |

## Pages

| URL | What it shows | Who can see it |
|---|---|---|
| (every page) | Age gate until the visitor has answered Ja; header with logo, search field, type menu, Favoriter, Logga in / Mitt konto and the cart with the number of bottles; footer | Everyone |
| `/` | Hero with search field, the seven types as circles, the four newest wines, two collection cards | Everyone |
| `/viner` | All wines as cards, with filters (wine type, country, grape, price), sorting, search, number of hits, chips and "Rensa" | Everyone |
| `/viner/[slug]` | One wine: image, country and region, name, producer, vintage, description, grape, volume, alcohol, price, taste bars, food pairing, quantity + Lägg i varukorg, heart, average rating and reviews | Everyone |
| `/varukorg` | The cart's rows with +/−, Ta bort, row total, shipping 59 kr and total | Everyone |
| `/kassa` | Form: Dina uppgifter, Leverans, Betalning, the 20-year checkbox; the summary "Din beställning" | Everyone |
| `/order/[uuid]` | Order confirmation: order number, wines, quantity, shipping, total, payment method, address; for guests a prompt to create an account | Guest order: anyone with the link. Account order: only the owner |
| `/registrera` | Create account: name, email, password | Everyone |
| `/logga-in` | Log in: email, password | Everyone |
| `/konto` | Name, email, member since, account menu, Logga ut | Logged in |
| `/konto/ordrar` | The customer's orders: date, order number, number of bottles, total | Logged in |
| `/konto/recensioner` | The customer's reviews: wine, rating, text, date | Logged in |
| `/favoriter` | The customer's favourite wines as cards | Logged in |

## User stories

### Products (P)

**P1. See all wines**
As a visitor, I want to see all wines as cards, so that I get an overview of the range.
- [ ] `/viner` shows every wine in the test data as a card with image, country, type, vintage, name, producer and price
- [ ] A click on a card opens `/viner/[slug]` for that wine
- [ ] The list is sorted by name A–Ö
- [ ] Error case: a wine without a vintage shows "Utan årgång" on the card

**P2. Filter, sort and search the wines**
As a visitor, I want to filter by wine type, country, grape and price, sort and search, so that I quickly find a wine that suits me.
- [ ] `/viner?typ=rott` shows only red wines, and the heading becomes "Rött"
- [ ] `/viner?land=frankrike&pris=150-250` shows only French wines for 150–250 kr
- [ ] The price ranges are under 100, 100–150, 150–250, 250–500 and 500+
- [ ] `/viner?druva=…` shows only wines with that grape
- [ ] `/viner?sort=pris-asc` and `sort=pris-desc` sort by price; without `sort` the list is sorted by name A–Ö
- [ ] `/viner?q=rioja` shows wines whose name, producer, grape or food pairing contains "rioja"
- [ ] The page shows the number of hits, one chip per active filter (a click removes just that filter) and the link "Rensa" to `/viner`
- [ ] Error case: filters with no hits show "Inga viner matchar dina filter" and a link that clears the filters

**P3. See a wine**
As a visitor, I want to open a wine and see everything about it, so that I can make up my mind.
- [ ] `/viner/[slug]` shows country and region, name, producer, vintage, description, grape, volume, alcohol, price and food pairing
- [ ] Body, sweetness, tannin and acidity are shown as bars with five steps, one per filled-in value
- [ ] Fields without a value are not shown
- [ ] The page title in the tab is "<wine name> <vintage> | Korka Upp"
- [ ] The page shows the average rating with one decimal and the number of reviews, or no rating if the wine has no reviews
- [ ] Error case: `/viner/finns-inte` responds `404`

**P4. The home page**
As a visitor, I want a home page that shows ways into the range, so that I know where to start.
- [ ] `/` shows a hero with a search field; a search for "rioja" leads to `/viner?q=rioja`
- [ ] The seven types are shown as circles that link to `/viner?typ=…`
- [ ] The four most recently added wines are shown as cards, and "Se alla viner" leads to `/viner`
- [ ] The card "Stora röda. Små priser." leads to `/viner?typ=rott&pris=100-150`
- [ ] The card "Goda viner. Glödande kvällar." leads to `/viner?q=grill`
- [ ] Error case: a collection link with no hits shows "Inga viner matchar dina filter" on `/viner`

**P5. Review a wine I have bought**
As a logged-in customer, I want to rate and review a wine I have bought, so that others get help choosing.
- [ ] A customer who has bought the wine sees a form on the product page with a rating 1–5 and an optional text (max 1,000 characters)
- [ ] `POST /api/reviews` with a valid rating responds `201`, and the review shows up right away on the product page with first name and date, newest first
- [ ] A logged-out visitor sees "Logga in för att skriva ett omdöme" and a button to `/logga-in`
- [ ] A logged-in customer who hasn't bought the wine sees "Köp vinet för att kunna recensera det."
- [ ] Error case: `POST /api/reviews` for a wine the customer hasn't bought responds `403`
- [ ] Error case: a second review of the same wine responds `409`

**P6. My reviews**
As a logged-in customer, I want to see all my reviews, so that I remember what I thought.
- [ ] `/konto/recensioner` shows the customer's reviews with the wine's name (a link to the wine), rating, text and date, newest first
- [ ] Without reviews the page shows "Du har inte recenserat något vin än"
- [ ] Error case: a logged-out visitor is sent to `/logga-in`

### Orders (O)

**O1. The cart**
As a visitor, I want to put wines in a cart and change it, so that I can collect everything I want to buy.
- [ ] The product page has a quantity field (1–12) and "Lägg i varukorg"; the cards have "Lägg i varukorg" for one bottle
- [ ] If the wine is already in the cart, the quantity increases, never above 12
- [ ] The header shows the number of bottles in the cart, even after the page has been reloaded
- [ ] `/varukorg` shows image, name, vintage, unit price, quantity with +/−, Ta bort, row total, shipping 59 kr and total
- [ ] `GET /api/products?ids=…` with known ids responds `200` with name, price, vintage and image
- [ ] An empty cart shows "Din varukorg är tom" and a link to `/viner`
- [ ] Error case: `GET /api/products?ids=…` with an unknown id responds `400`

**O2. Checkout**
As a visitor, I want to order with or without an account, so that I get my wine.
- [ ] `/kassa` shows the sections Dina uppgifter (name, email, street address, postal code, city), Leverans ("Hemleverans, 59 kr") and Betalning (Kort, Faktura, Swish), plus the 20-year checkbox and "Lägg beställning"
- [ ] A guest sees "Fortsätt som gäst" and "Logga in"; a logged-in customer doesn't see them, and name and email are filled in
- [ ] `POST /api/orders` with a valid cart and valid fields responds `201` with the order's id, and the total is the sum of the items plus 59 kr, calculated with the prices in the database
- [ ] A logged-in customer's order is linked to the account
- [ ] After the purchase the cart is emptied and the customer is sent to `/order/[uuid]`
- [ ] With an empty cart `/kassa` shows "Din varukorg är tom" and a link to `/viner`
- [ ] Error case: `POST /api/orders` without the 20-year checkbox ticked responds `400`, and the form shows the error

**O3. The order confirmation**
As a customer, I want to see a confirmation of my order, so that I know it has gone through.
- [ ] `/order/[uuid]` shows the order number (e.g. #1042), date, wines, quantity, unit price, shipping, total, payment method and delivery address
- [ ] A guest order is shown to anyone with the link, and shows "Skapa ett konto nästa gång, så sparas dina ordrar och favoriter." with a link to `/registrera`
- [ ] An account order is shown to the logged-in owner
- [ ] Error case: an account order opened without being logged in as the owner responds `404`

**O4. Order history**
As a logged-in customer, I want to see my earlier orders, so that I remember what I have bought.
- [ ] `/konto/ordrar` shows the customer's orders with date, order number, number of bottles and total, newest first
- [ ] A click on an order opens `/order/[uuid]`
- [ ] Guest orders with the same email are not shown
- [ ] Without orders the page shows "Du har inga ordrar än" and a link to `/viner`
- [ ] Error case: a logged-out visitor is sent to `/logga-in`

**O5. The age question**
As the shop, I want to ask the visitor whether they are 20 or older, so that we don't sell wine to minors.
- [ ] On the first visit a box covers the page: "Du måste ha fyllt 20 år för att handla vin. Har du fyllt 20?" with Ja and Nej
- [ ] Ja closes the box and saves the cookie `age_ok` for 30 days; after a reload the box isn't shown
- [ ] A page fetched with the cookie `age_ok=1` doesn't contain the question
- [ ] Error case: Nej shows "Du behöver vara 20 år för att besöka sidan." and saves no cookie, so the question comes back on reload

### Users (A)

**A1. Log in and out**
As a customer, I want to log in and out, so that I can reach my account.
- [ ] `/logga-in` has email, password, "Logga in" and the link "Ny här? Skapa ett konto"
- [ ] `POST /api/auth/login` with the right details responds `200`, and the customer is sent to `/konto`
- [ ] Logged in, the header shows "Mitt konto"; logged out, it shows "Logga in"
- [ ] "Logga ut" on `/konto` calls `POST /api/auth/logout`, which responds `200`, and the header shows "Logga in" again
- [ ] Error case: `POST /api/auth/login` with the wrong password responds `401`, and the page shows "Fel mejl eller lösenord"

**A2. Create an account**
As a visitor, I want to create an account, so that my orders and favourites are saved.
- [ ] `/registrera` has name, email, password (at least 6 characters), "Skapa konto" and the link "Har du redan ett konto? Logga in"
- [ ] `POST /api/auth/register` with new details responds `201`; the customer is logged in right away and sent to `/konto`
- [ ] The name is shown on `/konto`
- [ ] Error case: an email that already exists responds `400`, and the page shows an error message

**A3. My profile**
As a logged-in customer, I want to see my profile, so that I know which account I'm logged in to.
- [ ] `/konto` shows name, email and "Medlem sedan <date>"
- [ ] The account menu links to Mina ordrar, Mina favoriter and Mina recensioner, and is on every account page
- [ ] Error case: a logged-out visitor is sent to `/logga-in`

**A4. Save favourites**
As a logged-in customer, I want to save wines as favourites with a heart, so that I find them again.
- [ ] The heart is on the cards and on the product page
- [ ] `POST /api/favorites` with a wine responds `201`, and the heart is filled in; after a reload it is still filled in
- [ ] Saving the same wine twice still gives only one favourite
- [ ] `DELETE /api/favorites/[productId]` responds `200`, and the heart is empty
- [ ] A logged-out visitor who clicks the heart is sent to `/logga-in`
- [ ] Error case: `POST /api/favorites` without a login responds `401`

**A5. My favourites**
As a logged-in customer, I want to see all my favourites, so that I can buy them again.
- [ ] `/favoriter` shows the customer's favourite wines as cards; the header's "Favoriter" leads here
- [ ] A click on the heart removes the wine from the page
- [ ] Error case: without favourites the page shows "Dina framtida favoriter väntar. Tryck på hjärtat vid ett vin för att spara det här." and the button "Hitta en favorit" to `/viner`
- [ ] A logged-out visitor is sent to `/logga-in`

## The API

| Method | Route | Takes | Who may call it | Status codes |
|---|---|---|---|---|
| GET | `/api/products?ids=1,2` | comma-separated product ids | Everyone | `200` name, price, vintage, image, slug per id · `400` unknown or invalid id |
| POST | `/api/orders` | `{ items: [{ productId, quantity }], name, email, street, postalCode, city, paymentMethod: "kort" \| "faktura" \| "swish", ageConfirmed }` | Everyone (a logged-in customer's order gets `user_id`) | `201` `{ id }` · `400` empty cart, unknown wine, quantity outside 1–12, missing field, postal code that isn't 5 digits, invalid payment method or `ageConfirmed` not `true` |
| POST | `/api/reviews` | `{ productId, rating, text? }` | Logged-in customer who has bought the wine | `201` · `400` rating outside 1–5 or text over 1,000 characters · `401` not logged in · `403` hasn't bought the wine · `409` has already reviewed the wine |
| POST | `/api/auth/register` | `{ name, email, password }` | Everyone | `201` logged in · `400` missing field, password under 6 characters or an email that already exists |
| POST | `/api/auth/login` | `{ email, password }` | Everyone | `200` logged in · `401` wrong email or password |
| POST | `/api/auth/logout` | – | Everyone | `200` |
| POST | `/api/favorites` | `{ productId }` | Logged-in customer | `201` (even if the wine already was a favourite) · `401` not logged in |
| DELETE | `/api/favorites/[productId]` | – | Logged-in customer | `200` · `401` not logged in |

The server always calculates prices and totals itself; the client never sends a price.

## Touchpoints

| What | Who builds it | Who uses it | The agreement |
|---|---|---|---|
| Header and footer in the layout | Everyone (ticket 01) | A, O | Ticket 01 builds the header with room for the login link and the cart counter. A switches the link between "Logga in" and "Mitt konto" in A1. O adds the counter in O1 |
| `getUser()` | A | P, O, A | Returns `{ id, email, name }` for the logged-in customer, or `null`. Used in every page and route that requires a login |
| `hasPurchased(userId, productId)` | O | P | Returns `true` if the customer has an order with the wine, otherwise `false`. P5 uses it for the form and for `403` |
| `ProductCard` | P | A, O, P | Takes a wine and shows image, country, type, vintage or "Utan årgång", name, producer and price. A adds `FavoriteButton` and O adds `AddToCartButton` to the card in their tickets; that is agreed here |
| `AddToCartButton` | O | P | Takes a wine and an optional quantity. P puts it on the product page with the quantity field |
| `FavoriteButton` | A | P | Takes `productId` and whether the wine already is a favourite. P puts it on the product page |
| The account menu | A | P, O | Links to `/konto`, `/konto/ordrar`, `/favoriter` and `/konto/recensioner`. P puts it on `/konto/recensioner` and O on `/konto/ordrar` |
| The cart in `localStorage` | O | O | The key `cart` with `[{ productId, quantity }]`. Only O reads and writes it |

## Testing

The integration tests run with Vitest against `npm run dev`. Every test goes through what the ticket built: its Route Handler when it has one, otherwise its page, fetched by URL and checked for status and content. `hasPurchased()` has neither a route nor a page and is called directly in the test. The tests create their own rows named `test-…` and remove them in `afterAll`. Tests that need a login use `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`, and log in through `POST /api/auth/login`.

| Story | What the test checks |
|---|---|
| P1 | `/viner` responds `200` and contains a known wine; a wine without a vintage shows "Utan årgång" |
| P2 | `/viner?typ=rott` contains a red and no white wine; `?q=…` finds a wine by producer; filters with no hits show "Inga viner matchar dina filter" |
| P3 | `/viner/[slug]` for a known wine responds `200` and shows name and price; an unknown slug responds `404` |
| P4 | `/` responds `200` and contains the links to `/viner?typ=rott&pris=100-150` and `/viner?q=grill` |
| P5 | `POST /api/reviews` responds `201` after a test order with the wine, `403` without a purchase, and `409` for a second review |
| P6 | `/konto/recensioner` without a login sends to `/logga-in`; logged in, it shows a test review |
| O1 | `GET /api/products?ids=…` responds `200` with the right price; an unknown id responds `400` |
| O2 | `POST /api/orders` responds `201` and the total is the sum plus 59 kr; without the 20-year checkbox it responds `400` |
| O3 | `/order/[uuid]` for a guest test order responds `200` and shows the order number; an account order without a login responds `404` |
| O4 | `/konto/ordrar` without a login sends to `/logga-in`; logged in, it shows a test order |
| O5 | `/` without a cookie contains the age question; with `age_ok=1` it doesn't contain the question |
| `hasPurchased()` | `true` for a test order with the wine, `false` for a wine the customer hasn't bought |
| A1 | `POST /api/auth/login` responds `200` with the test account and `401` with the wrong password |
| A2 | `POST /api/auth/register` responds `201` for `test-…@example.com` and `400` for the same email a second time |
| A3 | `/konto` without a login sends to `/logga-in`; logged in, it shows the test account's email |
| A4 | `POST /api/favorites` responds `201` logged in and `401` without a login; `DELETE` responds `200` |
| A5 | `/favoriter` logged in without favourites shows "Dina framtida favoriter väntar."; with a test favourite it shows the wine |

Every ticket is also checked by hand in the browser, and every test must have been seen failing once.

## Out of scope

- Admin panel for wines, producers, stock and moderation
- Stock: a `stock` field, "Slut i lager" and `409` when there are too few bottles (the first idea for stage 2)
- Real payment (e.g. Stripe), several delivery methods and free shipping
- Confirmation emails, email confirmation at sign-up, forgotten password, login with Google or BankID, age verification with BankID
- Guest orders linked to an account created later
- Saved addresses and editing the profile
- Editing or deleting reviews, moderation, ratings on the product cards and sorting by rating
- A cart that follows the customer between devices
- More filters: region, vintage, body, sweetness, tannin, acidity and "passar till"
- Several grapes per wine and tags for taste character and occasion
- Search suggestions while typing
- Sorting "Nyast först", the page "Nyheter" and the badge "Vår favorit"
- Checkout in several steps
- Landing pages per country and grape, a table for collections, and pagination
- B2B and restaurants

## Open questions

- None. (The wine images are decided: `image_url` is an external web address to a free image, from one or a few sites allowed in the Next.js image settings. They can later be downloaded to `public/` without changing anything else.)
