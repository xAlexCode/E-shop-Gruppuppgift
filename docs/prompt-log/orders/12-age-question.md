# 12: The age question

**Owner:** Orders/Amanda
**Branch:** `12-age-question`, `12-fix-age-gate`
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

3. "I will now correct ticket 12 on a separate branch.

   Read AGENTS.md, the PRD, ticket 12 in docs/tickets/orders.md and the existing implementation of the age question.

   A group member has identified that /viner/finns-inte returns HTTP 200 instead of 404 since ticket 12 was implemented.

   The problem appears to be caused by the entire page content being placed inside Suspense in app/layout.tsx in order to read the age_ok cookie. The server then starts sending HTTP 200 before the product page has time to call notFound().

   The group member's suggested solution is to:
   - Create a small AgeGate component that reads the cookie and displays AgeQuestion when needed.
   - Place only AgeGate inside Suspense.
   - Keep Header, main and Footer outside this Suspense boundary.
   - Replace inert with a native dialog element and showModal() so that the page behind the age question remains blocked.

   Investigate whether this is a suitable solution and suggest a simple implementation plan.

   Make sure that:
   - All acceptance criteria for ticket 12 are still met.
   - Product pages that do not exist return HTTP 404.
   - CartProvider and the shopping cart functionality are preserved.
   - The age question is not displayed to visitors who have already confirmed their age.
   - Existing integration tests are preserved or adapted where justified.

   Explain which files need to be created or modified and why.

   Follow AGENTS.md. Do not add new libraries, read .env, run setup.sql or modify the database.

   Do not write any code yet. Wait for my approval of the plan."
   - Answer/result: The AI recommended creating `components/AgeGate.tsx` and modifying `app/layout.tsx`, `components/AgeQuestion.tsx` and `tests/age-question.test.ts`. It explained that HTTP 404 needed to be verified separately because of streaming and Partial Prefetching. It suggested a possible additional change to `proxy.ts` if the initial solution did not resolve the problem.

4. "I approve the plan for the four proposed files.

   Implement AgeGate and the native dialog according to the plan and the instructions in AGENTS.md.

   Preserve CartProvider and all existing shopping cart functionality.

   Do not modify proxy.ts or the product page without my approval. If the 404 issue remains after implementation, report the result and wait for my approval before making further changes.

   Make sure all acceptance criteria for ticket 12 are still met.

   Report the results of the integration tests, lint and build, and explain what I need to check manually in the browser."
   - Answer/result: The AI implemented the four agreed file changes. The missing product page returned HTTP 404 instead of 200, both with and without the age confirmation cookie. All three age question tests passed, along with lint and TypeScript. The production build was blocked by the same Turbopack environment restriction as before. During manual testing, I discovered that pressing Escape closed the dialog.

5. "During manual testing, I discovered that Escape closes the age dialog even though it should remain open.

   Investigate why and correct this in AgeQuestion.tsx. Pay particular attention to the handling of the dialog's cancel event and preventDefault().

   Make only the change needed to prevent Escape from closing the dialog. Preserve the remaining functionality and the 404 solution."
   - Answer/result: The AI added a native cancel event listener directly to the dialog before calling showModal(). The listener called preventDefault() and was removed when the component unmounted. Lint passed, but manual testing showed that Escape could still close the dialog.

6. "The group has confirmed that the Escape issue needs to be resolved.

   Escape still closes the dialog despite the new cancel listener with preventDefault().

   Investigate whether the closedby='none' attribute (closedBy in React) can solve the problem with the project's existing React version.

   Also investigate why the current cancel listener does not work as expected.

   Keep the change limited to AgeQuestion.tsx. Preserve the 404 solution and the remaining functionality. Do not add any new libraries."
   - Answer/result: The AI verified that the project's React version renders `closedby="none"` without warnings. It explained that some cancel events may not be cancelable, meaning that preventDefault() may have no effect. The exact cause in the browser was not confirmed. The AI added `closedby="none"` and a keydown handler as a fallback for older browsers. All three age question tests passed, along with lint and TypeScript. Manual testing confirmed that Escape no longer closed the dialog.

## What we built

- A site-wide age confirmation dialog using the existing design and colour profile.
- A Server Component in `components/AgeGate.tsx` that reads the `age_ok` cookie.
- A Client Component in `components/AgeQuestion.tsx` that handles Ja and Nej.
- `POST /api/age-confirmation`, which saves the cookie for 30 days.
- A separate Suspense boundary around AgeGate instead of the entire page layout.
- A native HTML dialog opened with `showModal()`, which prevents interaction with the page behind it.
- Escape handling using `closedby="none"`, a cancel event listener and a keydown fallback.
- Three integration tests in `tests/age-question.test.ts`, updated to reflect the native dialog implementation.
- Preserved CartProvider and the existing shopping cart functionality.

## Problems and how we solved them

- Codex could not complete the production build because Turbopack was not permitted to bind to a port in its execution environment. Running `npm run build` locally succeeded.
- During the first manual check in an incognito window, the buttons appeared unresponsive. Testing again in a new incognito session resolved the issue. The exact cause was not established, and no code changes were needed.
- Codex initially ran only selected tests to avoid writing to the database. I ran the full test suite locally, and all 20 tests passed at that stage.
- During ticket 11, a product page integration test failed because a missing product returned HTTP 200 instead of 404. A group member investigated the issue by comparing the commits before and after ticket 12 and identified the Suspense boundary around the entire page as the cause.
- We agreed to correct the issue on a separate branch, `12-fix-age-gate`.
- Moving the cookie check into a separate AgeGate component and limiting the Suspense boundary to that component resolved the 404 issue without requiring changes to `proxy.ts` or the product page.
- Replacing the inert attribute with a native dialog introduced a problem where pressing Escape closed the age question without confirming the visitor's age.
- The initial Escape handling and a subsequent native cancel event listener did not resolve the problem.
- After discussing the issue with the group, I asked the AI to investigate the `closedby` attribute. Adding `closedby="none"` and a keydown fallback resolved the issue during manual testing.
- Codex was unable to complete the production build after the correction because of its execution environment restrictions. I ran the full test suite and production build locally instead.
- All 46 tests across 12 test files passed, and the production build successfully generated all 57 pages.
- I also started the production server using `npm run start` and verified with curl that `/viner/finns-inte` returned HTTP 404.

## Our own decisions

- Checked with the group before modifying the shared root layout.
- Approved reading the cookie on the server to prevent the dialog from flashing for visitors who have already confirmed their age.
- Initially approved wrapping the page layout in Suspense to support the project's Cache Components configuration.
- Used a small Client Component for the interactive functionality.
- Approved using a Route Handler to set the cookie, following the project's architecture.
- Kept the original implementation limited to the four agreed files without adding dependencies or modifying the database.
- Agreed with the group to correct the 404 regression on a separate branch.
- Approved the group member's suggested solution of separating AgeGate from the main page layout and using a native dialog.
- Chose not to modify `proxy.ts` or the product page unless the initial correction failed.
- Required the existing CartProvider and shopping cart functionality to be preserved.
- Identified the Escape issue through manual browser testing and discussed it with the group before continuing.
- Asked the AI to investigate a more targeted solution using the native dialog's `closedby` attribute rather than rebuilding the age question.
- Ran the full test suite and production build locally to verify the correction.
- Verified the HTTP status code in both development and production mode.

## Check

- [x] All tests for ticket 12 pass (3 of 3).
- [x] The full test suite passes (46 of 46 across 12 test files).
- [x] `npm run build` passes (57 of 57 pages generated).
- [x] `npm run lint` passes.
- [x] TypeScript check passes.
- [x] The cookie-condition test was verified to fail when the condition was intentionally broken during the original implementation. The correct implementation was restored and the test passed again.
- [x] Manually verified that the age question appears on the first visit during the original implementation.
- [x] Manually verified that Nej displays the correct message and that the question returns after reloading during the original implementation.
- [x] Manually verified that Ja closes the dialog and that the question does not return after reloading or navigating to /viner during the original implementation.
- [x] Verified in Chrome DevTools that age_ok=1 is saved with a 30-day expiration date.
- [x] Verified that missing product pages return HTTP 404 in development mode, both with and without the age confirmation cookie.
- [x] Verified that the missing product page returns HTTP 404 in production mode.
- [x] Manually verified that Escape no longer closes the age dialog after the correction.
- [x] All five shopping cart integration tests pass after the correction.
- [x] Repeat the remaining manual age question and shopping cart checks after the correction.
