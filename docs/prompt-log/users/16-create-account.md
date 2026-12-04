# 16: Create an account

**Owner:** Users   **Branch:** `16-create-account`   **Date:** 2026-11-30

## Prompts
Translated from Swedish, written from my side: what I asked, what the AI answered, and what I decided.

1. "Hi, do we meet all the criteria to start on ticket 16?"
   - Answer/result: I checked the blockers first. Yes: 02 (the only blocker) and 05 (`/konto`) were merged. The AI reminded me to turn off *Confirm email* in Supabase.
2. "I am on main now, write a plan before we start so I can double-check it"
   - Answer/result: I wanted to read the plan before any code. The AI wrote a plan with the route, the page, the form, the test and what is left out on purpose.
3. "OK, go ahead, confirm email is turned off"
   - Answer/result: I had turned off *Confirm email* in Supabase and approved the plan. The AI built `POST /api/auth/register`, `/registrera`, `RegisterForm` and `tests/register.test.ts`.

## What we built
- A visitor can create an account on `/registrera` with name, email and password, is logged in right away and sent to `/konto`, where the name is shown
- An email that already exists gives `400`, and the page shows "Det finns redan ett konto med den e-posten"

## Problems and how we solved them
- An email that already exists only gives an error from Supabase when *Confirm email* is off → I turned it off in Supabase

## Our own decisions
- The texts on the page say "Korka Upp" instead of "vinrum" from the mockup, and "Glömt lösenord?" is left out
- A missing field or a password under 6 characters is stopped by the form (`required`, `minLength`); the route also answers `400` itself if a field is missing, and Supabase gives `400` for a password that is too short

## Check
- [x] `npm test` passes
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: I created a new account on `/registrera` and landed on `/konto` with the name, tried the same email again and saw the error message, and the link "Har du redan ett konto? Logga in" goes to `/logga-in`
- [x] Test seen failing once: the route answered `200` instead of `201`, and the test failed with "expected 200 to be 201"
