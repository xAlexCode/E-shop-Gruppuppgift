# Users (A)

## 02: Log in and out
**Owner:** Users   **User stories:** A1   **Blocked by:** 01

### What to build
A customer can log in with email and password on `/login` and log out again. The header shows "My account" for a logged-in customer and "Log in" otherwise. The ticket also builds the touchpoint `getUser()`, which returns the logged-in customer (`{ id, email, name }`) or `null`, and which P and O use on every page and route that requires a login. The page follows the mockup, without "Forgot password?", and the info box says "This is a school project. Do not use a password you use on other sites."

### Acceptance criteria
- [x] `/login` has email, password, "Log in" and the link "New here? Create an account"
- [x] `POST /api/auth/login` with the right details responds `200`, and the customer is sent to `/account`
- [x] Logged in, the header shows "My account"; logged out, it shows "Log in"
- [x] `POST /api/auth/logout` responds `200`, and the header shows "Log in" again
- [x] Error case: `POST /api/auth/login` with the wrong password responds `401`, and the page shows "Wrong email or password"

### Done when
- [x] Every criterion passes, checked by hand, and the tests and the build pass

## 05: My profile
**Owner:** Users   **User stories:** A3   **Blocked by:** 02

### What to build
A logged-in customer sees their profile on `/account`: name, email and when the account was created, and can log out from there. The ticket also builds the touchpoint the account menu, with links to My account, My orders, My favorites and My reviews, which P and O put on their account pages. The page checks the login itself.

### Acceptance criteria
- [ ] `/account` shows name, email and "Member since <date>"
- [ ] The account menu links to `/account`, `/account/orders`, `/favorites` and `/account/reviews`
- [ ] "Log out" logs the customer out and sends them to `/`
- [ ] Error case: a logged-out visitor who opens `/account` is sent to `/login`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 16: Create an account
**Owner:** Users   **User stories:** A2   **Blocked by:** 02

### What to build
A visitor can create an account on `/register` with name, email and password, and is logged in right afterwards, without email confirmation. The name is saved in the customer's profile. The page follows the mockup, without "Forgot password?", with the field "Password" and the button "Create account".

### Acceptance criteria
- [ ] `/register` has name, email, password (at least 6 characters), "Create account" and the link "Already have an account? Log in"
- [ ] `POST /api/auth/register` with new details responds `201`; the customer is logged in and sent to `/account`
- [ ] The name is shown on `/account`
- [ ] Error case: an email that already exists responds `400`, and the page shows an error message

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 17: Save favorites
**Owner:** Users   **User stories:** A4   **Blocked by:** 02, 04, 07

### What to build
A logged-in customer can click the heart on a wine card or on the product page to save the wine as a favorite, and click again to remove it. The heart is filled in for wines that already are favorites. A logged-out visitor who clicks is sent to `/login`. A adds the heart to `ProductCard` (agreed in the touchpoints) and gives P a `FavoriteButton` to put on the product page.

### Acceptance criteria
- [ ] The heart is on the cards and on the product page
- [ ] `POST /api/favorites` responds `201`, and the heart is filled in; after a reload it is still filled in
- [ ] Saving the same wine twice still gives only one favorite
- [ ] `DELETE /api/favorites/[productId]` responds `200`, and the heart is empty
- [ ] A logged-out visitor who clicks the heart is sent to `/login`
- [ ] Error case: `POST /api/favorites` without a login responds `401`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 18: My favorites
**Owner:** Users   **User stories:** A5   **Blocked by:** 17

### What to build
A logged-in customer sees their favorite wines as cards on `/favorites`, where the header's "Favorites" leads, and can remove them with the heart. Without favorites the page shows the mockup's empty state. The page checks the login itself.

### Acceptance criteria
- [ ] `/favorites` shows the customer's favorite wines as cards; the header's "Favorites" leads here
- [ ] A click on the heart removes the wine from the page
- [ ] A logged-out visitor is sent to `/login`
- [ ] Error case: without favorites the page shows "Your future favorites are waiting. Tap the heart on a wine to save it here." and the button "Find a favorite" to `/wines`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
