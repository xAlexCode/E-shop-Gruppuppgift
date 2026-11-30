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
- [ ] `/konto` shows name, email and "Medlem sedan <date>"
- [ ] The account menu links to `/konto`, `/konto/ordrar`, `/favoriter` and `/konto/recensioner`
- [ ] "Logga ut" logs the customer out and sends them to `/`
- [ ] Error case: a logged-out visitor who opens `/konto` is sent to `/logga-in`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 16: Create an account
**Owner:** Users   **User stories:** A2   **Blocked by:** 02

### What to build
A visitor can create an account on `/registrera` with name, email and password, and is logged in right afterwards, without email confirmation. The name is saved in the customer's profile. The page follows the mockup, without "Glömt lösenord?", with the field "Lösenord" and the button "Skapa konto".

### Acceptance criteria
- [ ] `/registrera` has name, email, password (at least 6 characters), "Skapa konto" and the link "Har du redan ett konto? Logga in"
- [ ] `POST /api/auth/register` with new details responds `201`; the customer is logged in and sent to `/konto`
- [ ] The name is shown on `/konto`
- [ ] Error case: an email that already exists responds `400`, and the page shows an error message

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 17: Save favourites
**Owner:** Users   **User stories:** A4   **Blocked by:** 02, 04, 07

### What to build
A logged-in customer can click the heart on a wine card or on the product page to save the wine as a favourite, and click again to remove it. The heart is filled in for wines that already are favourites. A logged-out visitor who clicks is sent to `/logga-in`. A adds the heart to `ProductCard` (agreed in the touchpoints) and gives P a `FavoriteButton` to put on the product page.

### Acceptance criteria
- [ ] The heart is on the cards and on the product page
- [ ] `POST /api/favorites` responds `201`, and the heart is filled in; after a reload it is still filled in
- [ ] Saving the same wine twice still gives only one favourite
- [ ] `DELETE /api/favorites/[productId]` responds `200`, and the heart is empty
- [ ] A logged-out visitor who clicks the heart is sent to `/logga-in`
- [ ] Error case: `POST /api/favorites` without a login responds `401`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass

## 18: My favourites
**Owner:** Users   **User stories:** A5   **Blocked by:** 17

### What to build
A logged-in customer sees their favourite wines as cards on `/favoriter`, where the header's "Favoriter" leads, and can remove them with the heart. Without favourites the page shows the mockup's empty state. The page checks the login itself.

### Acceptance criteria
- [ ] `/favoriter` shows the customer's favourite wines as cards; the header's "Favoriter" leads here
- [ ] A click on the heart removes the wine from the page
- [ ] A logged-out visitor is sent to `/logga-in`
- [ ] Error case: without favourites the page shows "Dina framtida favoriter väntar. Tryck på hjärtat vid ett vin för att spara det här." and the button "Hitta en favorit" to `/viner`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
