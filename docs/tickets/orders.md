# Orders (O)

## 03: Has the customer bought the wine?

**Owner:** Orders **User stories:** – **Blocked by:** 01

### What to build

The touchpoint `hasPurchased(userId, productId)`, which P needs in 09 to let only customers who have bought a wine review it. It returns `true` if the customer has an order with the wine and `false` otherwise. It has neither a route nor a page, so the test calls it directly with a test order.

### Acceptance criteria

- [x] `hasPurchased()` returns `true` for a customer with an order that contains the wine
- [x] A guest order with the same email doesn't count
- [x] Error case: `hasPurchased()` returns `false` for a wine the customer hasn't bought

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 11: The cart

**Owner:** Orders **User stories:** O1 **Blocked by:** 04, 07

### What to build

A visitor can add wines to the cart from the cards (one bottle) and from the product page (a chosen quantity 1–12), see the number of bottles in the header, and change or remove rows on `/varukorg`. The cart is saved in the browser and stays after a reload. `/varukorg` fetches current names and prices from the server. O adds the button to `ProductCard` (agreed in the touchpoints) and gives P an `AddToCartButton` to put on the product page. The cart page follows the mockup, but the summary shows the shipping 59 kr instead of the text about free shipping.

### Acceptance criteria

- [x] The product page has a quantity field (1–12) and "Lägg i varukorg"; the cards have "Lägg i varukorg" for one bottle
- [x] If the wine is already in the cart, the quantity increases, never above 12
- [x] The header shows the number of bottles in the cart, even after the page has been reloaded
- [x] `/varukorg` shows image, name, vintage, unit price, quantity with +/−, Ta bort, row total, shipping 59 kr and total
- [x] `GET /api/products?ids=…` with known ids responds `200` with name, price, vintage, image and type
- [x] An empty cart shows "Din varukorg är tom" and a link to `/viner`
- [x] Error case: `GET /api/products?ids=…` with an unknown id responds `400`

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 12: The age question

**Owner:** Orders **User stories:** O5 **Blocked by:** 01

### What to build

On the first visit a box covers the page and asks whether the visitor is 20 or older. Ja is saved in a cookie for 30 days so that the question doesn't come back; Nej shows a message and saves nothing. The server reads the cookie, so someone who has already answered Ja never sees the box flash.

### Acceptance criteria

- [x] On the first visit a box covers the page: "Du måste ha fyllt 20 år för att handla vin. Har du fyllt 20?" with Ja and Nej
- [x] Ja closes the box and saves the cookie `age_ok` for 30 days; after a reload the box isn't shown
- [x] A page fetched with the cookie `age_ok=1` doesn't contain the question
- [x] Error case: Nej shows "Du behöver vara 20 år för att besöka sidan." and saves no cookie, so the question comes back on reload

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 13: Checkout

**Owner:** Orders **User stories:** O2 **Blocked by:** 02, 11

### What to build

A visitor orders the cart on `/kassa`, as a guest or logged in. The form has three sections in the mockup's style (Dina uppgifter, Leverans, Betalning), the 20-year checkbox and "Lägg beställning", and "Din beställning" shows the summary. The server checks everything, calculates the total with the prices in the database plus 59 kr shipping, and saves the order with the status mottagen. After the purchase the cart is emptied and the customer is sent to the confirmation page. Errors are shown in the form.

### Acceptance criteria

- [x] `/kassa` shows Dina uppgifter (name, email, street address, postal code, city), Leverans ("Hemleverans, 59 kr") and Betalning (Kort, Faktura, Swish), plus the 20-year checkbox and "Lägg beställning"
- [x] A guest sees "Fortsätt som gäst" and "Logga in"; a logged-in customer doesn't see them, and name and email are filled in
- [x] `POST /api/orders` with a valid cart and valid fields responds `201` with the order's id, and the total is the sum of the items plus 59 kr
- [x] A logged-in customer's order is linked to the account
- [x] After the purchase the cart is emptied and the customer is sent to `/order/[uuid]`
- [x] With an empty cart `/kassa` shows "Din varukorg är tom" and a link to `/viner`
- [x] Error case: `POST /api/orders` without the 20-year checkbox ticked responds `400`, and the form shows the error

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 14: The order confirmation

**Owner:** Orders **User stories:** O3 **Blocked by:** 02, 13

### What to build

After the purchase the customer sees their order on `/order/[uuid]`. A guest order can be opened by anyone with the link and prompts the guest to create an account next time. An account order is shown only to the logged-in owner; for everyone else the page doesn't exist.

### Acceptance criteria

- [x] `/order/[uuid]` shows the order number (e.g. #1042), date, wines, quantity, unit price, shipping, total, payment method and delivery address
- [x] A guest order is shown to anyone with the link, and shows "Skapa ett konto nästa gång, så sparas dina ordrar och favoriter." with a link to `/registrera`
- [x] An account order is shown to the logged-in owner
- [x] Error case: an account order opened without being logged in as the owner responds `404`

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 15: Order history

**Owner:** Orders **User stories:** O4 **Blocked by:** 02, 05

### What to build

A logged-in customer sees their orders on `/konto/ordrar`, with the account menu from 05, and can open each order. Guest orders with the same email are not shown. The page checks the login itself.

### Acceptance criteria

- [x] `/konto/ordrar` shows the customer's orders with date, order number, number of bottles and total, newest first
- [x] A click on an order opens `/order/[uuid]`
- [x] Guest orders with the same email are not shown
- [x] Without orders the page shows "Du har inga ordrar än" and a link to `/viner`
- [x] Error case: a logged-out visitor is sent to `/logga-in`

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 24: Pay with Stripe

**Owner:** Orders **User stories:** O6, O2, P8 **Blocked by:** 19, 20, 22

### What to build

A visitor pays for the cart by card at Stripe's hosted checkout. `/kassa` loses the Betalning section, and the button becomes "Gå till betalning". `POST /api/orders` checks the body with Zod, checks the stock with `checkStock()` (`409`), saves the order as `pending` with the database's prices in one transaction, creates a Stripe Checkout Session through the Stripe adapter, saves the session's id on the order, sets the guest cookie with `setGuestOrderCookie()` for a guest, and responds `201 { url }`. A logged-in customer's order gets the account's name and email, whatever the form sends. The session has the wines and the shipping as rows in öre, currency `sek`, the order's email, the order's id, expires after 30 minutes, and goes back to `/order/[uuid]` or, when cancelled, to `/varukorg`. Only the Stripe adapter talks to Stripe, with a 10-second time limit. If Stripe fails, the order is deleted and the route responds `503`. The form sends the browser to the `url`, shows `400`, `409` and `503` messages, and no longer empties the cart. Design ticket D3 changes the same form: merge D3 first and rebase before starting.

### Acceptance criteria

- [x] `/kassa` has Dina uppgifter, Leverans, the 20-year checkbox and "Gå till betalning", and no Betalning section
- [ ] `POST /api/orders` with a valid cart responds `201` with a `url` that starts with `https://checkout.stripe.com`, and the order is `pending` with the total of the database's prices plus 59 kr
- [x] "Gå till betalning" opens Stripe with the wines, quantities, prices and shipping; paying with 4242 4242 4242 4242 leads to `/order/[uuid]`
- [x] Cancelling at Stripe leads to `/varukorg`, and the cart is unchanged
- [x] A logged-in customer's order is linked to the account and gets the account's name and email
- [x] A guest's response sets the cookie `guest_order` with the order's id: `httpOnly`, `SameSite=Lax`, and it lasts one hour (moved here from 22, which has no route that sets it)
- [x] `POST /api/orders` with more bottles than in stock responds `409`, and the form shows "Det finns bara {stock} kvar av {name}."
- [x] Without the 20-year checkbox ticked it responds `400`, and the form shows the error
- [x] Error case: with a wrong `STRIPE_SECRET_KEY`, `POST /api/orders` responds `503`, no order is saved, and the form shows "Betalningen är inte tillgänglig just nu. Försök igen om en stund."

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 25: Order status on the confirmation page

**Owner:** Orders **User stories:** O7, O3 **Blocked by:** 19, 22

### What to build

The confirmation page `/order/[uuid]` shows the order's status and never changes it. A paid order shows "Tack för din beställning!" and "Betald". A `pending` order shows "Väntar på betalning. Ladda om sidan om en liten stund." and the link "Uppdatera" to the same page, because Stripe's message can arrive a moment after the customer. A `cancelled` order shows "Betalningen avbröts" and a link to `/varukorg`. The order details stay as before. A small client component empties the cart when the page shows a `pending` or `paid` order, so the cart is kept after a cancelled payment. Who may see the order comes from `visibleOrder(id, userId, await getGuestOrderId())` (22). The tests create orders with each status directly in the database.

### Acceptance criteria

- [x] A paid order shows "Tack för din beställning!" and "Betald", with the order number, date, wines, quantity, unit price, shipping, total and delivery address
- [x] A `pending` order shows "Väntar på betalning. Ladda om sidan om en liten stund." and the link "Uppdatera"
- [x] A `cancelled` order shows "Betalningen avbröts" and a link to `/varukorg`
- [x] The cart is empty after the page has shown a `pending` or `paid` order, and unchanged after a `cancelled` one
- [x] Opening the page doesn't change the order's status
- [x] Error case: an account order opened without being logged in as the owner responds `404`

### Done when

- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 26: The Stripe webhook

**Owner:** Orders **User stories:** O8, A6, P8 **Blocked by:** 20, 21, 23, 24

### What to build

Stripe tells the shop when a payment is done or has expired, and the shop updates the order exactly once. `POST /api/webhooks/stripe` reads the raw body and checks Stripe's signature with `STRIPE_WEBHOOK_SECRET` through the Stripe adapter (`400` when it is wrong); the signature is the check, so no Zod here. For `checkout.session.completed`, `markOrderPaid()` changes the order with the session's id from `pending` to `paid` and sets `paid_at`, and in the same transaction `decreaseStock()` lowers the stock; a database error responds `500`, so Stripe tries again. Only when the order changed: `sendOrderConfirmation()` with the key `order-confirmation/<orderId>`, then `syncStock()`, each in its own try so that a failure is logged and the next step still runs. For `checkout.session.expired`, `markOrderCancelled()` changes a `pending` order to `cancelled` and nothing else happens. Every other event, and a repeated one, gets `200`. The test builds its own events and signs them with `STRIPE_WEBHOOK_SECRET`, on a `test-…` wine and order with the email `delivered@resend.dev`. The hand check is a purchase with the test card while `stripe listen` forwards the events.

### Acceptance criteria

- [ ] A signed `checkout.session.completed` responds `200`, the order becomes `paid`, and its wine's stock is lower in the database
- [ ] After a purchase with the test card the confirmation page shows "Betald", the demo customer gets one email, and Algolia shows the same stock as the database
- [ ] The same event sent again responds `200`, and gives no second stock decrease and no new `email_sent_at`
- [ ] A signed `checkout.session.expired` responds `200`, and a `pending` order becomes `cancelled` with its stock unchanged
- [ ] With a wrong `RESEND_API_KEY` or Algolia key the order still becomes `paid`, and the webhook responds `200`
- [ ] Error case: an event with a wrong signature responds `400`, and nothing changes

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 27: Only paid orders count for reviews

**Owner:** Orders **User stories:** O8 **Blocked by:** 19

### What to build

`hasPurchased()` (03) counts only `paid` orders, so a customer can't review a wine from an order that was never paid. Reviews (09) use it for the form and for `403`, so nothing else changes. The test calls it directly with test orders of each status.

### Acceptance criteria

- [ ] `hasPurchased()` returns `true` for a customer with a `paid` order that contains the wine
- [ ] A guest order with the same email still doesn't count
- [ ] Error case: `hasPurchased()` returns `false` for a `pending` or `cancelled` order with the wine

### Done when

- [ ] Every criterion passes, checked by hand, and the tests and the build pass
