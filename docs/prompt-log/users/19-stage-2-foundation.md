# 19: Stage 2 foundation

**Owner:** Users   **Branch:** `ticket-19-stage-2-foundation`   **Date:** 2026-12-03

## Prompts
Translated from Swedish, written from my side: what I asked, what the AI answered, and what I decided.

1. "Hi, do you have everything you need to start ticket 19? And what do I need to do"
   - Answer/result: I wanted to know both what the AI needed and what my own part was. The AI read the ticket, the ER and the touchpoints in the PRD and wrote a plan: a migration `db/stage-2.sql`, the same changes in `db/setup.sql`, the new keys in `.env.example`, the three packages, and an empty version of every touchpoint function, each in a file its owner will own. It found that six test files from Orders and Products insert `payment_method`, which would break when the column is dropped, and asked whether it could change them and whether the route could ignore `paymentMethod` until ticket 24.
2. "Yes, go ahead, you may change the tests and the route"
   - Answer/result: I said yes to both. The AI created the branch, installed `zod`, `stripe` and `algoliasearch`, and wrote the migration, the stubs, the changes in `POST /api/orders` and `/order/[uuid]`, the changes in the six test files, and `tests/stage-2-foundation.test.ts`. Lint and build passed. Before I ran the migration it ran the new test against the old database, and all six cases failed.
3. "It says success, run the tests and the build"
   - Answer/result: I ran `stage-2.sql` in Supabase's SQL editor myself. The AI started the dev server, ran `npm test` (19 files, 83 tests passed), stopped the server, ran `npm run build` and `npm run lint` (both passed), and started the server again for my hand check.
4. "Great, can you remove the image addresses in setup.sql since we don't use them anymore?"
   - Answer/result: I thought the image addresses were left over. The AI changed nothing and explained that they are still used: the checkout shows them, `GET /api/products` returns them, the column is `not null` and twelve test files insert it. Removing them means dropping the column, which is outside ticket 19 and touches Orders' and Products' files. It suggested a separate ticket for Products.
5. "I sent it to the person with Products and they'll take it"
   - Answer/result: I handed it over to Products. Nothing was changed, and ticket 19 stays as it was.
6. "Looks like stock is there now, so everything works?"
   - Answer/result: I saw the stock column in Supabase and wanted to be sure. The AI read the database: Dom Pérignon has 0 bottles, Tignanello 2 and the other 38 wines 24, and all 8 old orders are `paid`. It pointed out that the shop doesn't show "Slutsåld" yet; Products builds that in their stock ticket.

## What we built
- The database has the stage 2 columns: `products.stock`, and `orders.stripe_session_id`, `paid_at` and `email_sent_at`. `orders.payment_method` is gone
- Old orders are `paid`, a new order is `pending`, and the database refuses any other status and a negative stock
- One wine is sold out (Dom Pérignon), one has 2 bottles left (Tignanello) and the rest have 24
- `.env.example` lists the eight new keys without values, and `zod`, `stripe` and `algoliasearch` are installed
- Every touchpoint function in the PRD exists with its agreed signature and throws "Not built yet", so every role can call the others' functions from today
- `visibleOrder()` moved, unchanged, to `lib/guest-order.ts`, which Users owns
- The checkout works as before, but the payment method is no longer saved, and the order confirmation no longer shows "Betalningsmetod"

## Problems and how we solved them
- **Other roles' tests would break.** Six test files from Orders and Products create orders with `payment_method`, and `checkout.test.ts` expected the status `mottagen`. The ticket only mentioned the route and the page.
  → The AI asked before changing them, and I said yes. It only removed `payment_method` and "Betalningsmetod" and changed `mottagen` to `pending`; nothing else in those files changed.
- **The form still sends `paymentMethod`.** The Betalning section stays until ticket 24.
  → The route no longer checks or saves the field and simply ignores it, so the checkout works in the meantime.
- **Lint warned about the empty functions.** Their parameters aren't used yet, which gave 14 warnings.
  → Each stub file has a line `eslint-disable @typescript-eslint/no-unused-vars`, which the owner removes when they build the functions.
- **The migration and the old code can't live side by side.** As soon as `payment_method` is dropped, the code on `main` can't save an order.
  → I run the migration in our shared Supabase at about the same time as the pull request is merged, and tell the group.
- **I wasn't sure what to run where.** `setup.sql` and `stage-2.sql` look alike, but `setup.sql` deletes all tables first.
  → I only ran `stage-2.sql`, once. The AI explained Supabase's warnings before I clicked Run.

## Our own decisions
- **The image addresses stay for now.** I thought they weren't used anymore, but the checkout and the API still use them. Removing them is a change to Products' data and to several roles' files, so I handed it to the person with Products instead of doing it in this ticket.
- **Which wines have low stock.** The ticket only says "0 for one and 2 for one". The AI picked Dom Pérignon (sold out) and Tignanello (2 left), two expensive wines, and I kept them.
- **Old orders get `paid_at`.** The migration sets `paid_at` to when the order was created, so that no paid order lacks a date. The ER only says the webhook sets it, but the old orders never went through a webhook.

## Check
- [x] `npm test` passes (19 files, 83 tests)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: <what we clicked>
- [x] Test seen failing once: the new test was run against the database before the migration, and all six cases failed (no `stock` column, 8 orders still `mottagen`, an order without `payment_method` refused)
