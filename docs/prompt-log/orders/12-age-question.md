# 12: The age question

**Owner:** Orders/Amanda
**Branch:** `12-age-question`
**Date:** 2026-12-01

## Prompts

Translated from Swedish.

1. "I am responsible for Orders (O) and will now implement ticket 12 – The age question.

   Read AGENTS.md, the PRD, ticket 12 in docs/tickets/orders.md and the relevant design materials. Examine the existing code structure.

   Suggest a simple implementation plan and integration tests covering all acceptance criteria.

   Explain which files need to be created or modified, why they are needed and what runs on the server and the client.

   Follow the existing project structure and the instructions in AGENTS.md. Keep the solution as simple as possible and do not modify functionality belonging to other tickets.

   Do not read .env, run setup.sql or modify the database.

   Do not write any code yet. Wait for my approval of the plan."
   - Answer/result: The AI proposed modifying `app/layout.tsx` and creating `components/AgeQuestion.tsx`, `app/api/age-confirmation/route.ts` and `tests/age-question.test.ts`. It also suggested a design based on the existing mockups.

2. "I approve the plan. I have checked with the group regarding the change to app/layout.tsx.

   Implement ticket 12 according to the plan and follow the instructions in AGENTS.md.

   Make sure cookies() works with the project's Cache Components and Suspense. Modify only the four agreed files.

   Report the results of the tests, build and lint, and explain what I need to check manually in the browser."
   - Answer/result: The AI implemented the age question in the four agreed files. All eight selected tests passed, along with lint and the TypeScript check.

## What we built

- A site-wide age confirmation dialog using the existing design and colour profile.
- A Server Component in `app/layout.tsx` that reads the `age_ok` cookie.
- A Client Component in `components/AgeQuestion.tsx` that handles Ja and Nej.
- `POST /api/age-confirmation`, which saves the cookie for 30 days.
- The `inert` attribute prevents interaction with the page behind the dialog.
- Three integration tests in `tests/age-question.test.ts`.

## Problems and how we solved them

- Codex could not complete the production build because Turbopack was not permitted to bind to a port in its execution environment. Running `npm run build` locally succeeded.
- During the first manual check in an incognito window, the buttons appeared unresponsive. Testing again in a new incognito session resolved the issue. The exact cause was not established, and no code changes were needed.
- Codex initially ran only selected tests to avoid writing to the database. I ran the full test suite locally, and all 20 tests passed.

## Our own decisions

- Checked with the group before modifying the shared root layout.
- Approved reading the cookie on the server to prevent the dialog from flashing for visitors who have already confirmed their age.
- Approved using Suspense to support the project's Cache Components configuration.
- Used a small Client Component for the interactive functionality.
- Approved using a Route Handler to set the cookie, following the project's architecture.
- Kept the implementation limited to the four agreed files without adding dependencies or modifying the database.

## Check

- [x] All tests for ticket 12 pass (3 of 3).
- [x] The full test suite passes (20 of 20).
- [x] `npm run build` passes.
- [x] `npm run lint` passes.
- [x] TypeScript check passes.
- [x] The cookie-condition test was verified to fail when the condition was intentionally broken. The correct implementation was restored and the test passed again.
- [x] Manually verified that the age question appears on the first visit.
- [x] Manually verified that Nej displays the correct message and that the question returns after reloading.
- [x] Manually verified that Ja closes the dialog and that the question does not return after reloading or navigating to /viner.
- [x] Verified in Chrome DevTools that age_ok=1 is saved with a 30-day expiration date.
