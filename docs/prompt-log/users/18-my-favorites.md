# 18: My favorites

**Owner:** Users   **Branch:** `18-my-favorites`   **Date:** 2026-12-01

## Prompts
Translated from Swedish, written from my side: what I asked, what the AI answered, and what I decided.

1. "Hi, do we have everything we need to start ticket 18?"
   - Answer/result: Ticket 17 was merged, the header already linked to `/favoriter`, and `ProductCard` already took `isFavorite`. The AI noticed that `FavoriteButton` only changed its own heart, so a removed wine would stay on `/favoriter` until a reload.
2. "Yes, write the plan for ticket 18"
   - Answer/result: I wanted to see the plan first. The AI wrote a plan with the page, a `router.refresh()` in `FavoriteButton`, and a test that registers its own `test-…` account.
3. "Yes, go ahead, create the branch and start coding"
   - Answer/result: I approved the plan. The AI created the branch, `app/favoriter/page.tsx`, the change in `FavoriteButton` and `tests/my-favorites.test.ts`. One test in `product-page.test.ts` failed; the AI ran it again without my changes and it failed on `main` too, so it isn't from this ticket.
4. "Can't we change the design of the product itself on the favorites page to look like the one in Shoppingcart.jpg? So that it's a smaller image with text and then the heart, so you can uncheck and check it?"
   - Answer/result: I looked at the page and thought the big cards gave a poor overview, so I suggested the cart's design instead. The AI suggested a new `FavoriteRow` instead of changing `ProductCard`, which Products owns. It pointed out that being able to check the heart again would break the criterion "A click on the heart removes the wine from the page", and asked which I wanted.
5. "Yes, sorry, keep the criterion. But I think design-wise it becomes easier to get an overview of your favorite wines."
   - Answer/result: I kept the criterion but held on to the design idea. The AI built `FavoriteRow`: a small image, name, producer, vintage · price, and the heart to the right. The row still disappears on a click.
6. "But could we have two on the same row in desktop mode, and keep it as it is now on mobile?"
   - Answer/result: One column left most of a wide screen empty, so I asked for two. The list became a grid: two rows side by side from `md`, one column on a phone.

## What we built
- `/favoriter` shows the logged-in customer's favorite wines as rows like in the cart, the latest saved first, two side by side on desktop
- A click on the heart removes the wine, and the row disappears from the page
- Without favorites the page shows the empty state from the mockup, with "Hitta en favorit" to `/viner`
- A logged-out visitor is sent to `/logga-in`

## Problems and how we solved them
- **A removed wine stayed on the page.** `FavoriteButton` from ticket 17 only changed its own state (the heart went empty), but the list on `/favoriter` is read by the server, and the server didn't know anything had changed. So the wine stayed until a reload, which breaks the criterion "A click on the heart removes the wine from the page".
  → After a successful click the button calls `router.refresh()`. Next.js then asks the server for the page again, the server reads the favorites from the database, and the wine is no longer in the list. We chose this over keeping the list in the browser (`useState` with the wines), because then the page would need to be a Client Component, and the stack says pages stay on the server. It is one line in a file I (Users) already own, and on `/viner` and the product page nothing visible changes.
- **The empty-state test depended on the test account.** `TEST_USER_EMAIL` is the account I use when I test by hand, so it may already have favorites. Then the test for "Dina framtida favoriter väntar." would fail for a reason that has nothing to do with the code.
  → The test registers its own account, `test-my-favorites-<uuid>@example.com`, through `POST /api/auth/register`. A new account always starts without favorites, so the test is the same every time. It also makes its own `test-…` wine, so it never touches the shop's own data. In `afterAll` the account, the wine and the producer are deleted; the favorites go with them (`on delete cascade`).
- **One test failed that I hadn't touched.** `product-page.test.ts` "/viner/finns-inte responds 404" got `200`.
  → We stashed my changes and ran it on `main`: it failed there too. So it isn't from this ticket, and the file belongs to Products. I tell the owner of ticket 07 instead of fixing it here.

## Our own decisions
- **Rows like in `Shoppingcart.jpg` instead of the big cards.** This was my idea. On `/viner` the big cards are good for browsing, since the image sells the wine. On `/favoriter` the customer already knows the wines and wants to find one again, so a compact list with a small image, name, producer and price gives a better overview. The PRD says "as cards", but `AGENTS.md` says the developer decides the details where the design leaves something out, and the mockup for `/favoriter` only shows the empty state. The criteria are unchanged, so the tests didn't need to change either.
- **A new `FavoriteRow` instead of changing `ProductCard`.** `ProductCard` is a touchpoint that Products owns: `/viner` uses it, and the home page will too. Giving it a second layout would mean changing another role's file and risking their pages. A separate component in my own area only affects `/favoriter`. It still reuses the `ProductCardWine` type and `FavoriteButton`, so the data and the heart work exactly as on the cards.
- **The row disappears on a click; I kept the criterion.** First I wanted to be able to uncheck and check the heart again on the page. The AI pointed out that this would break "A click on the heart removes the wine from the page" in the PRD, which the whole group agreed on. Changing a shared criterion should be a group decision, not something one role does inside a ticket, so I kept it. If you remove a wine by mistake, you can save it again on `/viner`.
- **Two rows side by side on desktop, one column on a phone.** A single column of rows leaves most of a wide screen empty, and with two columns you see twice as many favorites without scrolling. On a phone there's no room for two, so it stays one column. The switch is at `md` (768 px), where two rows still have room for the name and the heart.
- **The latest saved favorite first** (`order by created_at desc`). The AI picked this and I kept it: the wine you just saved is the one you most likely are looking for, and the column already exists in the `favorites` table, so no change to the database was needed.

## Check
- [x] `npm test` passes (except `product-page.test.ts` "/viner/finns-inte responds 404", which already fails on `main`)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: I clicked "Favoriter" in the header, saved wines on `/viner`, removed them with the heart on `/favoriter` until the empty state showed, checked the rows in mobile width, and two side by side on desktop
- [x] Test seen failing once: removed the redirect to `/logga-in` (the login test failed), and changed the query to `limit 0` (the "saved favorite is shown" test failed)
