# Users (A)

## 02: Log in and out
**Owner:** Users   **User stories:** A1   **Blocked by:** 01

### What to build
A customer can log in with email and password on `/logga-in` and log out again. The header shows "Mitt konto" for a logged-in customer and "Logga in" otherwise. The ticket also builds the touchpoint `getUser()`, which returns the logged-in customer (`{ id, email, name }`) or `null`, and which P and O use on every page and route that requires a login. The page follows the mockup, without "Glömt lösenord?", and the info box says "Det här är ett skolprojekt. Använd inte ett lösenord du har på andra sidor."

### Acceptance criteria
- [x] `/logga-in` has email, password, "Logga in" and the link "Ny här? Skapa ett konto"
- [x] `POST /api/auth/login` with the right details responds `200`, and the customer is sent to `/konto`
- [x] Logged in, the header shows "Mitt konto"; logged out, it shows "Logga in"
- [x] `POST /api/auth/logout` responds `200`, and the header shows "Logga in" again
- [x] Error case: `POST /api/auth/login` with the wrong password responds `401`, and the page shows "Fel mejl eller lösenord"

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 05: My profile
**Owner:** Users   **User stories:** A3   **Blocked by:** 02

### What to build
A logged-in customer sees their profile on `/konto`: name, email and when the account was created, and can log out from there. The ticket also builds the touchpoint the account menu, with links to Mitt konto, Mina ordrar, Mina favoriter and Mina recensioner, which P and O put on their account pages. The page checks the login itself.

### Acceptance criteria
- [x] `/konto` shows name, email and "Medlem sedan <date>"
- [x] The account menu links to `/konto`, `/konto/ordrar`, `/favoriter` and `/konto/recensioner`
- [x] "Logga ut" logs the customer out and sends them to `/`
- [x] Error case: a logged-out visitor who opens `/konto` is sent to `/logga-in`

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 16: Create an account
**Owner:** Users   **User stories:** A2   **Blocked by:** 02

### What to build
A visitor can create an account on `/registrera` with name, email and password, and is logged in right afterwards, without email confirmation. The name is saved in the customer's profile. The page follows the mockup, without "Glömt lösenord?", with the field "Lösenord" and the button "Skapa konto".

### Acceptance criteria
- [x] `/registrera` has name, email, password (at least 6 characters), "Skapa konto" and the link "Har du redan ett konto? Logga in"
- [x] `POST /api/auth/register` with new details responds `201`; the customer is logged in and sent to `/konto`
- [x] The name is shown on `/konto`
- [x] Error case: an email that already exists responds `400`, and the page shows an error message

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 17: Save favorites
**Owner:** Users   **User stories:** A4   **Blocked by:** 02, 04, 07

### What to build
A logged-in customer can click the heart on a wine card or on the product page to save the wine as a favorite, and click again to remove it. The heart is filled in for wines that already are favorites. A logged-out visitor who clicks is sent to `/logga-in`. A adds the heart to `ProductCard` (agreed in the touchpoints) and gives P a `FavoriteButton` to put on the product page.

### Acceptance criteria
- [x] The heart is on the cards and on the product page
- [x] `POST /api/favorites` responds `201`, and the heart is filled in; after a reload it is still filled in
- [x] Saving the same wine twice still gives only one favorite
- [x] `DELETE /api/favorites/[productId]` responds `200`, and the heart is empty
- [x] A logged-out visitor who clicks the heart is sent to `/logga-in`
- [x] Error case: `POST /api/favorites` without a login responds `401`

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 18: My favorites
**Owner:** Users   **User stories:** A5   **Blocked by:** 17

### What to build
A logged-in customer sees their favorite wines as cards on `/favoriter`, where the header's "Favoriter" leads, and can remove them with the heart. Without favorites the page shows the mockup's empty state. The page checks the login itself.

### Acceptance criteria
- [x] `/favoriter` shows the customer's favorite wines as cards; the header's "Favoriter" leads here
- [x] A click on the heart removes the wine from the page
- [x] A logged-out visitor is sent to `/logga-in`
- [x] Error case: without favorites the page shows "Dina framtida favoriter väntar. Tryck på hjärtat vid ett vin för att spara det här." and the button "Hitta en favorit" to `/viner`

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 19: Stage 2 foundation

**Owner:** Users **User stories:** – **Blocked by:** nothing

### What to build

Everything the other stage 2 tickets build on, done first so that nobody waits. The database gets the stage 2 columns and rules from `docs/ER.md`: an existing database through a migration run once in Supabase's SQL editor, a new one through the updated setup script. Old orders with the status `mottagen` become `paid`, and every wine gets a stock: 24 bottles for most, 0 for one and 2 for one. `.env.example` lists the new keys without values, and the packages `zod`, `stripe` and `algoliasearch` are installed. Every shared function in the PRD's touchpoints gets an empty version with its agreed signature and types, which throws "Not built yet" until its owner builds it, so every role can call the others' functions from day one. `visibleOrder()` moves, unchanged, from Orders' file to a new file that Users owns. Because `payment_method` is dropped, `POST /api/orders` stops saving it and `/order/[uuid]` stops showing "Betalningsmetod"; Orders has agreed to these small changes in their files. Otherwise the shop works as before: the Betalning section is still in the form until 24 removes it, and new orders are saved as `pending`.

### Acceptance criteria

- [x] In Supabase, `products` has `stock`, and `orders` has `stripe_session_id`, `paid_at` and `email_sent_at` and no `payment_method`, with the rules in `docs/ER.md`
- [x] Every old order has the status `paid`, and a new order gets `pending`
- [x] One wine has stock 0, one has 2 and the rest have 24
- [x] `.env.example` lists `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `ALGOLIA_APP_ID`, `ALGOLIA_WRITE_KEY`, `ALGOLIA_INDEX_NAME`, `RESEND_API_KEY`, `ADMIN_EMAIL` and `SITE_URL`, without values
- [x] Every touchpoint function in the PRD exists with its agreed signature
- [x] Error case: an order with a status outside `pending`, `paid` and `cancelled`, or a wine with a negative stock, is refused by the database

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 21: Order confirmation email

**Owner:** Users **User stories:** A6 **Blocked by:** 19

### What to build

The touchpoint `sendOrderConfirmation(orderId, idempotencyKey)`, which the webhook (26) and "Skicka igen" (30) both use. It reads the order and its rows from the database, so the address is always the one on the order, and sends the email "Orderbekräftelse #<order number> | Korka Upp" from `onboarding@resend.dev` with the wines, quantity, unit price, shipping and total. Only the Resend adapter talks to Resend, with `fetch`, a time limit of 5 seconds and the idempotency key. When Resend has accepted the email, the order's `email_sent_at` is set; on any failure the function throws and `email_sent_at` stays as it was. It has neither a route nor a page, so the test calls it directly with a test order to `delivered@resend.dev`. Resend without our own domain only sends to the account's own address, so the hand check uses the demo customer.

### Acceptance criteria

- [x] `sendOrderConfirmation()` for a paid test order sends an email with the wines, quantity, unit price, shipping and total to the order's email
- [x] The order's `email_sent_at` is set after the email was sent
- [x] The same idempotency key twice gives only one email
- [x] Error case: with a wrong `RESEND_API_KEY` the function throws, and `email_sent_at` is unchanged

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 22: Only the owner sees a guest order

**Owner:** Users **User stories:** O7 **Blocked by:** 19

### What to build

The touchpoints `setGuestOrderCookie(orderId)`, `getGuestOrderId()` and the new rule in `visibleOrder(orderId, userId, guestOrderId)`. Today a guest order on `/order/[uuid]` is shown to anyone with the link; from now on it is shown only in the browser that placed it. When a guest orders, the server sets the cookie `guest_order` with the order's id: `httpOnly`, `Secure`, `SameSite=Lax` (so it comes along on the way back from Stripe), `Path=/`, for one hour. A new guest order overwrites it. An account order is still shown only to its logged-in owner. Orders calls `setGuestOrderCookie()` from `POST /api/orders` in 24, so the cookie's settings are checked there. `visibleOrder()` gets the cookie's value as a third parameter from `getGuestOrderId()`, since it can't be async (postgres.js runs an awaited piece of `sql` as its own query); Orders' two calls change to match. The test fetches the page for a guest test order with and without the cookie.

### Acceptance criteria

- [x] `/order/[uuid]` for a guest order responds `200` with the cookie `guest_order` holding its id
- [x] An account order is still shown to the logged-in owner
- [x] Error case: a guest order without the cookie, or with another order's id in it, responds `404`

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 30: Order status and "Skicka igen"

**Owner:** Users **User stories:** A7 **Blocked by:** 21

### What to build

A logged-in customer sees each order's status in `/konto/ordrar` ("Betald", "Väntar på betalning" or "Avbruten"), and can send a paid order's confirmation email again. The button "Skicka igen" is a small client component on paid orders; it is disabled while it sends, and then shows "Mejlet är skickat" or the error. The route checks, in this order: the id with Zod, the login, that the order is the customer's own, that it is paid, and that the last email was sent more than a minute ago; then it calls `sendOrderConfirmation()` with a new idempotency key for every try. Guests have no order history, so they can't send again. The order history page is Orders' (15); Users adds the status and the button, as agreed in the touchpoints.

### Acceptance criteria

- [x] `/konto/ordrar` shows each order's status: "Betald", "Väntar på betalning" or "Avbruten"
- [x] Paid orders have the button "Skicka igen", and it is disabled while it sends
- [x] `POST /api/orders/[id]/resend-email` on the customer's own paid order responds `200`, sends the email and updates `email_sent_at`, and the page shows "Mejlet är skickat"
- [x] A second try within a minute responds `429`, and the page shows "Vänta en minut innan du skickar igen."
- [x] An order that isn't paid responds `409`; an invalid id responds `400`
- [x] When Resend doesn't answer, the route responds `503` and the page shows "Mejlet kunde inte skickas just nu."
- [x] Error case: someone else's order or a guest order responds `404`, and without a login `401`

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 31: README and Vercel

**Owner:** Users **User stories:** – **Blocked by:** 26, 29, 30

### What to build

The shop runs on Vercel with all three services, and a new member can set it up from the README alone. The README describes, for Stripe, Algolia and Resend: the account to create (test mode for Stripe), which keys go into `.env` and where to find them, how to test the webhook locally with `stripe listen`, how to fill Algolia with `npm run sync:search` and how to sync it again if a stock update failed, and that Resend without our own domain only sends to the account's address. On Vercel the keys are environment variables, `SITE_URL` is the Vercel address, and the Stripe webhook points at the Vercel address with its own `STRIPE_WEBHOOK_SECRET`. The whole purchase is checked on Vercel with the demo customer. This ticket has no new route or page, so it adds no test; it runs the whole suite.

### Acceptance criteria

- [x] The README describes how to set up Stripe, Algolia and Resend, and how to sync Algolia again
- [x] `.env.example` lists every key, without values
- [x] On Vercel, a purchase with the test card shows "Betald" on the confirmation page, sends one email, and gives a lower stock in the database and the same stock in Algolia
- [x] On Vercel, `/sok?q=grill` finds wines, and Föregående and Nästa keep the search term
- [x] Error case: with a wrong Algolia or Resend key on Vercel, a wine can still be bought and the order becomes `paid`

### Done when

- [x] Every criterion passes, checked by hand, and `npm test`, `npm run build` and `npm run lint` pass
- [x] Afterwards: the adapters moved to `lib/integrations/` (`search.ts`, `payment.ts`, `email.ts`), as the integration requirement asks, and the webhook uses our own `PaymentEvent` type instead of Stripe's. `lib/email.ts` became `lib/order-confirmation.ts` and `lib/payments.ts` became `lib/order-status.ts`, so the names don't mix with the adapters
