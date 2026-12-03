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
