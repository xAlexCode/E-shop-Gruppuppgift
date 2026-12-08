# Fix: remove extra texts from the home page, /viner and /sok

**Owner:** Products/Lottie   **Branch:** `main` (no ticket)   **Date:** 2026-12-08

## Prompts
Translated from Swedish.

1. "Remove these texts from the page, and change nothing else in the layout. Show the plan first." The hero's label "Smakfullt utvalt. Personligt upptäckt." and the link "Utforska alla viner ↗"; the heading "Vad är du sugen på?" and the text "En värld av smaker att upptäcka", replaced by an `sr-only` h2 "Vintyper"; the label "Hitta din nästa favorit" on /viner and /sok; the footer line "För vinets skull. För stunderna tillsammans.". Check the spacing, update the test in `tests/home-page.test.ts`, add a line to D7, write this log, commit on `main` without pushing.
   - Answer/result: A plan with the texts, four margin changes and the test change. Searched every test for the removed texts: only the heading test in `tests/home-page.test.ts` used one.
2. "Yes, run the plan, with the four margin changes and a commit on main without a push."
   - Answer/result: Built it, ran the tests, the build and lint, and this log.

## What we built
- `/`: the hero starts with the H1 and ends with the search form. The wine types have a visually hidden heading "Vintyper" for screen readers.
- `/viner` and `/sok`: the H1 comes straight after the breadcrumb.
- The footer keeps "Ett skolprojekt. Endast för dig över 20 år." under the logo.

## Our own decisions
- The four margin changes: the hero's H1 loses `mt-6`, since it is now first in its column; the wine type list loses `mt-10`, so there are 64 px (the section's `pt-16`) under the selling points instead of 104 px; the H1 on /viner and /sok goes from `mt-3` to `mt-10`, the label's old distance from the breadcrumb.
- No new ticket, only a "Changed later" line under D7 in `docs/tickets/design.md`. Older prompt logs and ticket 08 still mention the texts, as a record of what was built then.
- `components/Footer.tsx` is everyone's file (01). Lottie asked for the change and tells the group.

## Check
- [x] `npm test`: 116 passed, 6 failed. The 6 are in `checkout.test.ts` and `stripe-webhook.test.ts` (no Stripe keys in the local `.env`), and fail the same way without this change.
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked in headless Chrome at 1280 px: the hero's H1, the wine types under the selling points and the H1 on /viner and /sok have good spacing.
- [x] Test seen failing once: the test looked for "Vintyper" before the page was changed and failed (`expected -1 to be greater than -1`). After the change it passed.
