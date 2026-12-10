# PRD: Korka Upp

## The product

Korka Upp is a Swedish online wine shop for private customers, from beginners to enthusiasts. The customer finds a wine among about 40 wines with filters, search and a clear taste profile, puts it in the cart and orders, with or without an account. With an account the customer saves favorites, sees their orders and reviews wines they have bought.

Stage 2 connects the shop to three services: the customer pays by card at Stripe (test mode only), searches the range with Algolia, and gets an order confirmation by email through Resend. The database always holds the right price and stock; Algolia is only a copy for searching.

The shop itself is in Swedish: the routes and every text the customer sees (in quotes below) stay in Swedish.

## Users

| Who | What they can do |
|---|---|
| Visitor (guest) | Answer the age question, see and filter wines, search, open a wine, add to the cart, pay as a guest at Stripe, see their order confirmation in the browser they ordered from, and get a confirmation email |
| Logged-in customer | Everything a guest can, plus: see their profile, their order history with each order's status, their favorites and their reviews, save favorites, review wines they have bought, and send a paid order's confirmation email again |
| Admin | A logged-in account whose email is `ADMIN_EMAIL`. Can send all wines to Algolia through `POST /api/admin/sync-search`. There is no admin page |

## Pages

| URL | What it shows | Who can see it |
|---|---|---|
| (every page) | Age gate until the visitor has answered Ja; header with logo, search field (to `/sok`), type menu, Favoriter, Logga in / Mitt konto and the cart with the number of bottles; footer | Everyone |
| `/` | Hero with search field (to `/sok`), the seven types as circles, the four newest wines, two collection cards | Everyone |
| `/viner` | All wines as cards, with filters (wine type, country, grape, price), sorting, number of hits, chips and "Rensa"; "Slutsåld" on wines with no stock | Everyone |
| `/sok` | Search with Algolia: the search field, the hits as cards (6 per page), Föregående, Nästa and "Sida X av Y"; `q` and `page` are in the URL | Everyone |
| `/viner/[slug]` | One wine: image, country and region, name, producer, vintage, description, grape, volume, alcohol, price, taste bars, food pairing, quantity + Lägg i varukorg (or "Slutsåld"), heart, average rating and reviews | Everyone |
| `/varukorg` | The cart's rows with +/−, Ta bort, row total, shipping 59 kr and total | Everyone |
| `/kassa` | Form: Dina uppgifter, Leverans, the 20-year checkbox and "Gå till betalning"; the summary "Din beställning" | Everyone |
| `/order/[uuid]` | Order confirmation: the order's status, order number, wines, quantity, shipping, total, address; for guests a prompt to create an account | Guest order: only the browser that placed it, for one hour. Account order: only the owner |
| `/registrera` | Create account: name, email, password | Everyone |
| `/logga-in` | Log in: email, password | Everyone |
| `/konto` | Name, email, member since, account menu, Logga ut | Logged in |
| `/konto/ordrar` | The customer's orders: date, order number, number of bottles, total, status, and "Skicka igen" on paid orders | Logged in |
| `/konto/recensioner` | The customer's reviews: wine, rating, text, date | Logged in |
| `/favoriter` | The customer's favorite wines as cards | Logged in |

## User stories

### Products (P)

**P1. See all wines**
As a visitor, I want to see all wines as cards, so that I get an overview of the range.
- [ ] `/viner` shows every wine in the test data as a card with image, country, type, vintage, name, producer and price
- [ ] A click on a card opens `/viner/[slug]` for that wine
- [ ] The list is sorted by name A–Ö
- [ ] Error case: a wine without a vintage shows "Utan årgång" on the card

**P2. Filter and sort the wines**
As a visitor, I want to filter by wine type, country, grape and price, and sort, so that I quickly find a wine that suits me.
- [ ] `/viner?typ=rott` shows only red wines, and the heading becomes "Rött"
- [ ] `/viner?land=frankrike&pris=150-250` shows only French wines for 150–250 kr
- [ ] The price ranges are under 100, 100–150, 150–250, 250–500 and 500+
- [ ] `/viner?druva=…` shows only wines with that grape
- [ ] `/viner?sort=pris-asc` and `sort=pris-desc` sort by price; without `sort` the list is sorted by name A–Ö
- [ ] The page shows the number of hits, one chip per active filter (a click removes just that filter) and the link "Rensa" to `/viner`
- [ ] Error case: filters with no hits show "Inga viner matchar dina filter" and a link that clears the filters

(Stage 2 moved the free-text search from `/viner?q=` to `/sok`, see P7.)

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
- [ ] `/` shows a hero with a search field; a search for "rioja" leads to `/sok?q=rioja`
- [ ] The seven types are shown as circles that link to `/viner?typ=…`
- [ ] The four most recently added wines are shown as cards, and "Se alla viner" leads to `/viner`
- [ ] The card "Stora röda. Små priser." leads to `/viner?typ=rott&pris=100-150`
- [ ] The card "Goda viner. Glödande kvällar." leads to `/sok?q=grill`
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

**P7. Search with pages**
As a visitor, I want to search the range and page through the hits, so that I find a wine by name, producer, grape or food.
- [ ] The search field in the header and in the hero leads to `/sok?q=…`
- [ ] `/sok?q=grill` shows 6 wines, "Sida 1 av 2" and Nästa; Nästa leads to `/sok?q=grill&page=2`, which shows Föregående and keeps "grill" in the search field
- [ ] Föregående isn't shown on the first page, and Nästa isn't shown on the last
- [ ] `/sok` without a search term shows all wines, 6 per page
- [ ] The cards show the price and stock from the database, in Algolia's order
- [ ] A search with no hits shows "Inga viner matchar "…"" and a link to `/viner`; a search term over 100 characters shows "Sökordet är för långt"
- [ ] Error case: `/sok?q=grill&page=99` (or `page=abc`) shows "Sidan finns inte" and the link "Till första sidan"
- [ ] Error case: when Algolia doesn't answer, `/sok` responds `200` and shows "Sökningen fungerar inte just nu." and a link to `/viner`

**P8. Stock and sold out**
As a visitor, I want to see when a wine is sold out, so that I don't try to buy it.
- [ ] A wine with stock 0 shows "Slutsåld" on the card and on `/viner/[slug]`, and "Lägg i varukorg" is disabled
- [ ] The quantity field on the product page allows at most the stock, and at most 12
- [ ] After a paid order the wine's stock is lower in the database, and the same in Algolia
- [ ] Error case: `POST /api/orders` with more bottles than in stock responds `409` with "Det finns bara {stock} kvar av {name}.", and the form shows it

**P9. Send all wines to Algolia**
As an admin, I want to send every wine to Algolia, so that the search is up to date.
- [ ] `npm run sync:search` sends every wine with its stock to Algolia, and `/sok` finds them
- [ ] Running it again doesn't create any duplicates
- [ ] `POST /api/admin/sync-search` logged in as `ADMIN_EMAIL` responds `200` with the number of wines
- [ ] Error case: `POST /api/admin/sync-search` without a login responds `401`, and logged in as an ordinary customer `403`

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
As a visitor, I want to fill in my details with or without an account, so that I can go on to pay.
- [ ] `/kassa` shows the sections Dina uppgifter (name, email, street address, postal code, city) and Leverans ("Hemleverans, 59 kr"), plus the 20-year checkbox and "Gå till betalning"; there is no Betalning section
- [ ] A guest sees "Fortsätt som gäst" and "Logga in"; a logged-in customer doesn't see them, and name and email are filled in
- [ ] A logged-in customer's order is linked to the account, and gets the account's name and email, whatever the form sends
- [ ] With an empty cart `/kassa` shows "Din varukorg är tom" and a link to `/viner`
- [ ] Error case: `POST /api/orders` without the 20-year checkbox ticked responds `400`, and the form shows the error

**O3. The order confirmation**
As a customer, I want to see a confirmation of my order, so that I know what I have ordered.
- [ ] `/order/[uuid]` shows the order number (e.g. #1042), date, wines, quantity, unit price, shipping, total and delivery address
- [ ] A guest order shows "Skapa ett konto nästa gång, så sparas dina ordrar och favoriter." with a link to `/registrera`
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

**O6. Pay with Stripe**
As a visitor, I want to pay by card at Stripe, so that my order is paid safely.
- [ ] "Gå till betalning" sends the customer to Stripe's checkout page, with the wines, quantities, prices and shipping 59 kr
- [ ] `POST /api/orders` with a valid cart responds `201` with a `url` that starts with `https://checkout.stripe.com`, and the order is saved as `pending` with the prices from the database
- [ ] Paying with the test card 4242 4242 4242 4242 leads to `/order/[uuid]`
- [ ] Cancelling at Stripe leads to `/varukorg`, and the cart is unchanged
- [ ] Error case: when Stripe doesn't answer, `POST /api/orders` responds `503`, no order is saved, and the form shows "Betalningen är inte tillgänglig just nu. Försök igen om en stund."

**O7. See my order's status**
As a customer, I want to see whether my order is paid, so that I know it went through.
- [ ] A paid order shows "Tack för din beställning!" and "Betald" on `/order/[uuid]`; if the page was opened before Stripe's message arrived, a reload shows it
- [ ] A `pending` order shows "Väntar på betalning. Ladda om sidan om en liten stund." and the link "Uppdatera"
- [ ] A `cancelled` order shows "Betalningen avbröts" and a link to `/varukorg`
- [ ] The cart is empty after the page has shown a `pending` or `paid` order
- [ ] A guest order is shown in the browser that placed it, for one hour
- [ ] The page never changes the order's status
- [ ] Error case: a guest order opened without the browser's cookie responds `404`

**O8. Stripe tells the shop about the payment**
As the shop, I want Stripe's events to update the order, so that the status is always right.
- [ ] `POST /api/webhooks/stripe` with a signed `checkout.session.completed` responds `200`, and the order becomes `paid`
- [ ] A signed `checkout.session.expired` responds `200`, and a `pending` order becomes `cancelled` without touching the stock
- [ ] The same event sent twice responds `200` both times, and gives one stock decrease and one email
- [ ] Only `paid` orders count as a purchase for reviews
- [ ] Error case: an event with a wrong signature responds `400`, and nothing changes

### Users (A)

The assignment calls this role Customers; the prefix stays A from stage 1.

**A1. Log in and out**
As a customer, I want to log in and out, so that I can reach my account.
- [ ] `/logga-in` has email, password, "Logga in" and the link "Ny här? Skapa ett konto"
- [ ] `POST /api/auth/login` with the right details responds `200`, and the customer is sent to `/konto`
- [ ] Logged in, the header shows "Mitt konto"; logged out, it shows "Logga in"
- [ ] "Logga ut" on `/konto` calls `POST /api/auth/logout`, which responds `200`, and the header shows "Logga in" again
- [ ] Error case: `POST /api/auth/login` with the wrong password responds `401`, and the page shows "Fel mejl eller lösenord"

**A2. Create an account**
As a visitor, I want to create an account, so that my orders and favorites are saved.
- [ ] `/registrera` has name, email, password (at least 6 characters), "Skapa konto" and the link "Har du redan ett konto? Logga in"
- [ ] `POST /api/auth/register` with new details responds `201`; the customer is logged in right away and sent to `/konto`
- [ ] The name is shown on `/konto`
- [ ] Error case: an email that already exists responds `400`, and the page shows an error message

**A3. My profile**
As a logged-in customer, I want to see my profile, so that I know which account I'm logged in to.
- [ ] `/konto` shows name, email and "Medlem sedan <date>"
- [ ] The account menu links to Mina ordrar, Mina favoriter and Mina recensioner, and is on every account page
- [ ] Error case: a logged-out visitor is sent to `/logga-in`

**A4. Save favorites**
As a logged-in customer, I want to save wines as favorites with a heart, so that I find them again.
- [ ] The heart is on the cards and on the product page
- [ ] `POST /api/favorites` with a wine responds `201`, and the heart is filled in; after a reload it is still filled in
- [ ] Saving the same wine twice still gives only one favorite
- [ ] `DELETE /api/favorites/[productId]` responds `200`, and the heart is empty
- [ ] A logged-out visitor who clicks the heart is sent to `/logga-in`
- [ ] Error case: `POST /api/favorites` without a login responds `401`

**A5. My favorites**
As a logged-in customer, I want to see all my favorites, so that I can buy them again.
- [ ] `/favoriter` shows the customer's favorite wines as cards; the header's "Favoriter" leads here
- [ ] A click on the heart removes the wine from the page
- [ ] Error case: without favorites the page shows "Dina framtida favoriter väntar. Tryck på hjärtat vid ett vin för att spara det här." and the button "Hitta en favorit" to `/viner`
- [ ] A logged-out visitor is sent to `/logga-in`

**A6. Order confirmation email**
As a customer, I want an email when I have paid, so that I have a receipt.
- [ ] A paid order sends one email, "Orderbekräftelse #<order number> | Korka Upp", to the email on the order, with the wines, quantity, unit price, shipping and total
- [ ] The address is the one saved on the order, never one sent from the browser
- [ ] The order's `email_sent_at` is set when the email has been sent
- [ ] The same Stripe event sent twice gives only one email
- [ ] Error case: when Resend doesn't answer or the key is wrong, the order is still `paid`, the stock is still sent to Algolia, and the webhook responds `200`

**A7. Send the confirmation again**
As a logged-in customer, I want to send my order confirmation again, so that I get it if it went missing.
- [ ] `/konto/ordrar` shows each order's status: "Betald", "Väntar på betalning" or "Avbruten"
- [ ] Paid orders have the button "Skicka igen"; it is disabled while it sends
- [ ] `POST /api/orders/[id]/resend-email` on the customer's own paid order responds `200`, sends the email again and updates `email_sent_at`, and the page shows "Mejlet är skickat"
- [ ] A second try within a minute responds `429`, and the page shows "Vänta en minut innan du skickar igen."
- [ ] An order that isn't paid responds `409`
- [ ] Error case: someone else's order or a guest order responds `404`, and without a login `401`

## The API

| Method | Route | Takes | Who may call it | Status codes |
|---|---|---|---|---|
| GET | `/api/products?ids=1,2` | comma-separated product ids | Everyone | `200` name, price, vintage, image, slug, type, stock per id · `400` unknown or invalid id |
| POST | `/api/orders` | `{ items: [{ productId, quantity }], name, email, street, postalCode, city, ageConfirmed }`, validated with Zod | Everyone (a logged-in customer's order gets `user_id`, and the account's name and email) | `201` `{ url }` to Stripe; a guest also gets the cookie `guest_order` · `400` empty cart, unknown wine, quantity outside 1–12, missing field, postal code that isn't 5 digits or `ageConfirmed` not `true` · `409` not enough stock · `503` Stripe doesn't answer |
| POST | `/api/webhooks/stripe` | Stripe's event, the raw body with the header `stripe-signature` | Stripe | `200` handled, also for a repeated or unknown event · `400` wrong signature · `500` the database failed, so Stripe tries again |
| POST | `/api/orders/[id]/resend-email` | – (the id is validated with Zod) | Logged-in customer who owns the order | `200` sent · `400` invalid id · `401` not logged in · `404` not the customer's order, or a guest order · `409` the order isn't paid · `429` sent less than a minute ago · `503` Resend doesn't answer |
| POST | `/api/admin/sync-search` | – | Admin (`ADMIN_EMAIL`) | `200` `{ count }` · `401` not logged in · `403` not admin · `503` Algolia doesn't answer |
| POST | `/api/reviews` | `{ productId, rating, text? }` | Logged-in customer who has bought the wine | `201` · `400` rating outside 1–5 or text over 1,000 characters · `401` not logged in · `403` hasn't bought the wine · `409` has already reviewed the wine |
| POST | `/api/auth/register` | `{ name, email, password }` | Everyone | `201` logged in · `400` missing field, password under 6 characters or an email that already exists |
| POST | `/api/auth/login` | `{ email, password }` | Everyone | `200` logged in · `401` wrong email or password |
| POST | `/api/auth/logout` | – | Everyone | `200` |
| POST | `/api/favorites` | `{ productId }` | Logged-in customer | `201` (even if the wine already was a favorite) · `401` not logged in |
| DELETE | `/api/favorites/[productId]` | – | Logged-in customer | `200` · `401` not logged in |

The server always calculates prices and totals itself; the client never sends a price.

**`POST /api/orders`, in order:** validate with Zod → check the stock in the database → save the order as `pending` with its rows and the database's prices, in one transaction → create a Stripe Checkout Session (hosted) → save its id on the order → set the guest cookie → respond `201 { url }`. If Stripe fails, the order is deleted and the route responds `503`. The session has the wines and the shipping as rows in öre, currency `sek`, the order's email, `metadata.orderId`, expires after 30 minutes, `success_url` `/order/[uuid]` and `cancel_url` `/varukorg`.

**The guest cookie `guest_order`:** the order's id, `httpOnly`, `Secure`, `SameSite=Lax` (so it is sent on the way back from Stripe), `Path=/`, one hour. A new guest order overwrites it.

**Order statuses:** `pending` (saved, not paid), `paid` and `cancelled`. Only the webhook changes them, and only from `pending`: `checkout.session.completed` makes it `paid`, `checkout.session.expired` makes it `cancelled`. `paid` and `cancelled` are final.

**The webhook, step by step:**

| Step | Who builds it | If it fails |
|---|---|---|
| 1. Check Stripe's signature with `STRIPE_WEBHOOK_SECRET` | Orders | Respond `400` |
| 2. In one transaction: `markOrderPaid()` changes the order with the session's id to `paid`, but only if it still is `pending`; when it changed a row, `decreaseStock()` lowers the stock of the order's wines | Orders + Products | Respond `500`, Stripe tries again |
| 3. Only if step 2 changed the order: send the confirmation email | Users | Log the error and go on |
| 4. Only if step 2 changed the order: send the new stock to Algolia | Products | Log the error and go on |
| 5. Respond `200` | Orders | – |

A repeated event updates no row in step 2, so it gives no extra email, no double stock decrease and no Algolia update. If a wine sold out while the customer was paying, the order is still `paid`, the stock stops at 0, and the webhook logs it for the shop to handle by hand.

**Timeouts and errors:** every call to a service has a time limit: Stripe 10 s (one retry), Algolia 2 s to connect, 3 s to search and 5 s to write, Resend 5 s. A service that is down, slow or has a wrong key looks the same to the customer: the checkout shows "Betalningen är inte tillgänglig just nu. Försök igen om en stund.", `/sok` shows "Sökningen fungerar inte just nu.", and "Skicka igen" shows "Mejlet kunde inte skickas just nu." Neither Algolia nor Resend is needed to buy a wine.

**Keys:** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `ALGOLIA_APP_ID`, `ALGOLIA_WRITE_KEY`, `ALGOLIA_INDEX_NAME`, `RESEND_API_KEY`, `ADMIN_EMAIL` and `SITE_URL` are all server only, never `NEXT_PUBLIC_`. On Vercel they are environment variables, and the Stripe webhook points at the Vercel address with its own `STRIPE_WEBHOOK_SECRET`. Only Stripe's test keys are used.

## Touchpoints

| What | Who builds it | Who uses it | The agreement |
|---|---|---|---|
| Header and footer in the layout | Everyone (ticket 01) | A, O | Ticket 01 builds the header with room for the login link and the cart counter. A switches the link between "Logga in" and "Mitt konto" in A1. O adds the counter in O1 |
| `getUser()` | A | P, O, A | Returns `{ id, email, name }` for the logged-in customer, or `null`. Used in every page and route that requires a login |
| `hasPurchased(userId, productId)` | O | P | Returns `true` if the customer has a `paid` order with the wine, otherwise `false`. P5 uses it for the form and for `403` |
| `ProductCard` | P | A, O, P | Takes a wine and shows image, country, type, vintage or "Utan årgång", name, producer, price and "Slutsåld" at stock 0. A adds `FavoriteButton` and O adds `AddToCartButton` to the card in their tickets; that is agreed here |
| `AddToCartButton` | O | P | Takes a wine, its `stock` and an optional quantity. At stock 0 it is disabled and says "Slutsåld". P puts it on the product page with the quantity field |
| `FavoriteButton` | A | P | Takes `productId` and whether the wine already is a favorite. P puts it on the product page |
| The account menu | A | P, O | Links to `/konto`, `/konto/ordrar`, `/favoriter` and `/konto/recensioner`. P puts it on `/konto/recensioner` and O on `/konto/ordrar` |
| The cart in `localStorage` | O | O | The key `cart` with `[{ productId, quantity }]`. Only O reads and writes it |
| Stage 2 foundation | A (first stage 2 ticket) | Everyone | The migration, the updated test data, the new keys in `.env.example`, the packages `zod`, `stripe` and `algoliasearch`, and an empty version of every function below with its agreed signature, which throws "Not built yet" until its owner builds it |
| `checkStock(items)` | P | O | Takes `[{ productId, quantity }]`; returns `null` when there is enough of every wine, otherwise `{ name, stock }` for the first that hasn't. Reads the database |
| `decreaseStock(transaction, orderId)` | P | O | Runs inside O's transaction in step 2; lowers each wine's stock by its quantity, never below 0, logs a wine that sold out, and returns the order's product ids |
| `search(q, page)` | P | P | Returns `{ productIds, page, totalPages }`, 6 per page; throws when Algolia doesn't answer |
| `syncStock(productIds)` | P | O | Reads the stock from the database and updates only wines that are already in Algolia; throws on failure |
| `syncAllProducts()` | P | P | Sends every wine to Algolia; safe to run again. Used by `npm run sync:search` and the admin route |
| `sendOrderConfirmation(orderId, idempotencyKey)` | A | O, A | Reads the order and its rows from the database, sends the email, then sets `email_sent_at`; throws on failure. The webhook uses the key `order-confirmation/<orderId>`, "Skicka igen" a new key per try |
| `setGuestOrderCookie(orderId)`, `getGuestOrderId()` and `visibleOrder(orderId, userId, guestOrderId)` | A | O | Sets and reads the guest cookie; `visibleOrder` lets the owner see an account order, and a guest order only when `guestOrderId` is its id. Call it as `visibleOrder(id, userId, await getGuestOrderId())`: it isn't async, because postgres.js runs an awaited piece of `sql` as its own query |
| `createCheckout(order)` and `verifyWebhook(body, signature)` | O | O | The only code that talks to Stripe. `createCheckout` returns the session's id and url; `verifyWebhook` returns the event or throws |
| `markOrderPaid(sessionId)` and `markOrderCancelled(sessionId)` | O | O | Change the order only from `pending`, in one transaction; return `{ changed, orderId, productIds }` |
| `ResendEmailButton` and the status in `/konto/ordrar` | A | – | A adds them to O's order history page; that is agreed here |
| The webhook route | O | – | Calls steps 3 and 4 from the start, through the functions above |

Each service has one adapter, the only code that talks to it: Stripe (O), Algolia (P) and Resend (A, with `fetch`). The rest of the shop uses the functions above and our own types. Each file has one owner.

## Testing

The integration tests run with Vitest against `npm run dev`. Every test goes through what the ticket built: its Route Handler when it has one, otherwise its page, fetched by URL and checked for status and content. `hasPurchased()`, `checkStock()`, `decreaseStock()` and `sendOrderConfirmation()` have neither a route nor a page and are called directly in the test. The tests create their own rows named `test-…` and remove them in `afterAll`. Tests that need a login use `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`, and log in through `POST /api/auth/login`.

The services in the tests:
- **Stripe events** are built by the test and signed with `STRIPE_WEBHOOK_SECRET` through the `stripe` package, so no Stripe CLI is needed. `POST /api/orders` creates a real session with the test key; no money moves.
- **Email:** test orders use the address `delivered@resend.dev`, Resend's test address, so no real person gets an email.
- **Algolia:** the webhook only updates wines that are already in Algolia, so a test wine never ends up in the index; `/sok` only reads it.
- **Stock:** a test that changes stock creates its own `test-…` wine; the shop's wines are never changed.
- **A wrong key** for Algolia or Resend is checked by hand: change it in `.env`, restart the server and buy a wine.

| Story | What the test checks |
|---|---|
| P1 | `/viner` responds `200` and contains a known wine; a wine without a vintage shows "Utan årgång" |
| P2 | `/viner?typ=rott` contains a red and no white wine; filters with no hits show "Inga viner matchar dina filter" |
| P3 | `/viner/[slug]` for a known wine responds `200` and shows name and price; an unknown slug responds `404` |
| P4 | `/` responds `200` and contains the links to `/viner?typ=rott&pris=100-150` and `/sok?q=grill` |
| P5 | `POST /api/reviews` responds `201` after a paid test order with the wine, `403` without a purchase, and `409` for a second review |
| P6 | `/konto/recensioner` without a login sends to `/logga-in`; logged in, it shows a test review |
| P7 | `/sok?q=grill` shows "Sida 1 av 2" and a link to `page=2`; `page=2` shows Föregående and keeps `q`; `page=99` shows "Sidan finns inte" |
| P8 | `/viner/[slug]` for the wine with stock 0 shows "Slutsåld"; `checkStock()` returns the wine when the quantity is too high; `POST /api/orders` responds `409` |
| P9 | `POST /api/admin/sync-search` responds `401` without a login and `403` with the test account |
| O1 | `GET /api/products?ids=…` responds `200` with the right price; an unknown id responds `400` |
| O2 | `POST /api/orders` without the 20-year checkbox responds `400` |
| O3 | `/order/[uuid]` for an account test order responds `404` without a login, and shows the order number to the logged-in owner |
| O4 | `/konto/ordrar` without a login sends to `/logga-in`; logged in, it shows a test order |
| O5 | `/` without a cookie contains the age question; with `age_ok=1` it doesn't contain the question |
| O6 | `POST /api/orders` responds `201` with a `url` to `https://checkout.stripe.com`, and the order is `pending` with the total of the database's prices plus 59 kr |
| O7 | `/order/[uuid]` for a guest test order responds `200` with the cookie `guest_order` and `404` without it; a paid test order shows "Betald" |
| O8 | A signed `completed` event makes a test order `paid` and lowers its test wine's stock; the same event again changes nothing; a signed `expired` event makes a `pending` order `cancelled`; a wrong signature responds `400`; `hasPurchased()` is `false` for a `pending` order |
| `hasPurchased()` | `true` for a paid test order with the wine, `false` for a wine the customer hasn't bought |
| A1 | `POST /api/auth/login` responds `200` with the test account and `401` with the wrong password |
| A2 | `POST /api/auth/register` responds `201` for `test-…@example.com` and `400` for the same email a second time |
| A3 | `/konto` without a login sends to `/logga-in`; logged in, it shows the test account's email |
| A4 | `POST /api/favorites` responds `201` logged in and `401` without a login; `DELETE` responds `200` |
| A5 | `/favoriter` logged in without favorites shows "Dina framtida favoriter väntar."; with a test favorite it shows the wine |
| A6 | `sendOrderConfirmation()` for a paid test order to `delivered@resend.dev` sets `email_sent_at`; after a repeated webhook event `email_sent_at` is unchanged |
| A7 | `POST /api/orders/[id]/resend-email` responds `200` for the test account's paid test order, `429` right after, `409` for a `pending` order, `404` for someone else's order and `401` without a login |

Every ticket is also checked by hand in the browser, and every test must have been seen failing once. The whole purchase (test card → "Betald" → email → lower stock in the database and in Algolia) is checked by hand locally with `stripe listen`, and on Vercel.

## Out of scope

- Admin panel for wines, producers, stock and moderation
- Live payments; only Stripe's test mode is used. Several delivery methods and free shipping
- Refunding a payment automatically when a wine sold out during the payment
- Statuses for shipping and returns
- Reloading a `pending` confirmation page automatically
- Confirmation emails from our own domain, email confirmation at sign-up, forgotten password, login with Google or BankID, age verification with BankID
- Sending the confirmation again for guest orders, and trying a failed automatic email again
- Guest orders linked to an account created later
- Saved addresses and editing the profile
- Editing or deleting reviews, moderation, ratings on the product cards and sorting by rating
- A cart that follows the customer between devices, and showing the stock in the cart
- "Bara X kvar" and reserving stock while the customer pays
- Filters and sorting through Algolia, and syncing Algolia again automatically
- Rewriting stage 1's routes to Zod
- More filters: region, vintage, body, sweetness, tannin, acidity and "passar till"
- Several grapes per wine and tags for taste character and occasion
- Search suggestions while typing
- Sorting "Nyast först", the page "Nyheter" and the badge "Vår favorit"
- Checkout in several steps
- Landing pages per country and grape, a table for collections, and pagination on `/viner`
- B2B and restaurants

Known limitations we accept:
- A guest whose automatic email fails gets no email, and can't use "Skicka igen"
- A guest's confirmation page works for one hour, in the browser that ordered
- Two tabs that click "Skicka igen" at exactly the same time can send two emails
- If step 4 fails, Algolia shows an old stock until `npm run sync:search` or the admin route runs again; the shop itself always uses the database's stock
- Resend without our own domain only sends to the Resend account's address, so the demo is done with a customer who has that address

## Open questions

- None. (The accounts are decided: each role creates the account for its service, Orders Stripe in test mode, Products Algolia and Users Resend, and the keys are shared outside git. The Users member is the demo customer, with the same email as the Resend account. Orders installs the Stripe CLI to test the webhook by hand locally; the integration tests don't need it.)
