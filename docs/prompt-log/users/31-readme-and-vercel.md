# 31: README and Vercel

**Owner:** Users   **Branch:** `31-readme-and-vercel`   **Date:** 2026-12-08

## Prompts
Translated from Swedish, written from my side: what I asked, what the AI answered, and what I decided.

1. Do you have all the other tickets in place for ticket 31?"
   - Answer/result: The AI checked that the blockers 26, 29 and 30 were merged into `main`, that `.env.example` lists every key the code uses (except an optional test key, `ORDER_CONFIRMATION_TEST_URL`), and that the README was still the default text from create-next-app.
2. "Write a summarized README?"
   - Answer/result: The AI wrote a plan for the README and waited for my OK, as `AGENTS.md` says.
3. "It says 'fill in the keys (see below)', that suggests the keys are in the text?"
   - Answer/result: I was right that it could be misread. The AI rewrote the line so it says that the README only tells where to find each key, and that the values are never in the repository.
4. "Okay, can we deploy step by step?"
   - Answer/result: The AI guided me through Vercel: import the repository, add the keys, deploy, and only then the webhook and `SITE_URL`, since both need the Vercel address. I asked a lot along the way: whether the integrations for Stripe and Supabase were needed (no, they could point the app at other accounts), whether we need a `vercel.json` (no), and whether the test keys should be on Vercel (no).
5. "Can you add to the README that there's a different webhook secret in Vercel than in .env?"
    - Answer/result: The AI added it in the Stripe section and under Deploy on Vercel.
6. "Yes, add the link and the table"
    - Answer/result: The AI added the link to the live site and a table of who did what, with our git names from the prompt logs.
7. "Why should SITE_URL be the Vercel address and not localhost?"
    - Answer/result: `SITE_URL` is where Stripe sends the customer after paying. `localhost` always means the customer's own computer, so on Vercel it must be the Vercel address, and locally `localhost`.
8. "But some shouldn't be on Development, so the public can't get the key"
    - Answer/result: The AI had first said to tick all three environments. After my question it changed its answer: server keys never reach the browser whatever the environment, but Development keys can be pulled down to a computer with `vercel env pull`, and we don't use Development at all. So every key has Production and Preview, no key has Development, and the secret keys are marked *Sensitive*.

## What we built
- A README that covers the project in short, how to set it up locally, the keys for Supabase, Stripe, Algolia and Resend, how to sync Algolia again, the tests, and the deploy on Vercel
- The shop runs on https://e-shop-gruppuppgift.vercel.app, with a Stripe webhook of its own

## Problems and how we solved them
- I thought the webhook secret in `.env` would work on Vercel → every webhook has its own secret; the Vercel one comes from a webhook in Stripe's dashboard
- The webhook needs the Vercel address, which doesn't exist before the first deploy → deploy first without `STRIPE_WEBHOOK_SECRET` and `SITE_URL`, then add them and redeploy
- We didn't know whose email `ADMIN_EMAIL` should be → I asked the group

## Our own decisions
- The README only summarizes the project, since we write our own reflections
- The key values are never in the README or the repository, only in `.env` and in Vercel
- No key is on Development in Vercel, and the secret keys are *Sensitive*
- We skipped Vercel's integrations for Stripe and Supabase, since we already have both

## Check
- [x] `npm test` passes
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand on Vercel: <purchase with the test card, /sok?q=grill, purchase with a wrong Algolia or Resend key>
- [x] Test seen failing once: no new test in this ticket, it runs the whole suite
