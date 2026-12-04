# 05: My profile

**Owner:** Users/Alexandra   **Branch:** `05-my-profile`   **Date:** 2026-11-30

## Prompts
Translated from Swedish, written from my side: what I asked, what the AI answered, and what I decided.

1. "Hi, can you check that you have the information from the project so we can start on ticket 05 on its own branch?"
   - Answer/result: I wanted the work on its own branch and a check before any code. The AI read the ticket, the PRD, the existing login code and the design, and created the branch `05-my-profile`. It made a plan with four files and waited for my OK. It also remembered that I had decided to fix the `Date.now()` bug in this ticket.
2. "Sounds good, let's go!"
   - Answer/result: I approved the plan. The AI read the Next.js docs for `connection()` and `redirect()`, built the page, the account menu and the tests, saw the tests fail once on purpose, and ran `npm test`, `npm run build` and `npm run lint`.
3. "No, I don't get the problem with Date.now()"
   - Answer/result: I checked `npm run dev` while logged in, and the `Date.now()` error no longer showed up.

## What we built
- `/konto` shows the customer's name, email and "Medlem sedan <date>", the account menu and the button "Logga ut"
- A logged-out visitor who opens `/konto` is sent to `/logga-in`
- The account menu (touchpoint) with links to Mitt konto, Mina ordrar, Mina favoriter and Mina recensioner, for P and O to put on their account pages
- `getUser()` now also returns when the account was created
- Two integration tests: `/konto` logged out and logged in

## Problems and how we solved them
- When logged in, `npm run dev` showed an error about `Date.now()` while prefetching, because Supabase checks the login's expiry time → `await connection()` was added first in `getUser()`, so it only runs on a real request.
- The test account had no "Medlem sedan", because it has no row in `profiles` (only registration, ticket 16, creates one) → The date is taken from Supabase Auth instead, which saves when every account was created.
- The redirect to `/logga-in` responds `200` and not `307` → The page streams with `<Suspense>`, so Next.js sends the redirect as a meta tag in the HTML, as the docs describe. The test checks for that tag.

## Our own decisions
- I chose to fix the `Date.now()` bug inside this ticket instead of on its own branch, since `/konto` uses `getUser()` and would have shown the same error.

## Check
- [x] `npm test` passes
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: <what we clicked>
- [x] Test seen failing once: the redirect was replaced with `return null` and the email was removed from the page, and both tests failed
