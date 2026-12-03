# Fix: Atkinson's fallback font and the sign-in headings

**Owner:** Products/Lottie   **Branch:** `fix-font-fallback`   **Date:** 2026-12-03

Found while checking ticket D6: "the wrong font" on `/logga-in`.

## Prompts
Translated from Swedish.
Ticket numbers are written as D1–D6; the branch names keep the old numbers 19–24.

1. "The right font doesn't load on /logga-in."
   - Answer/result: Checked the dev server: the CSS and every font file the CSS points to respond `200`, and nothing on the page uses a font that isn't loaded. Suggested a hard reload, and asked which text looked wrong.
2. "It still shows the wrong font, and it says the cache is disabled." Then the build warning: "Failed to find font override values for font `Atkinson Hyperlegible Next`. Skipping generating a fallback font."
   - Answer/result: The warning explained a real gap: `--font-atkinson` had no fallback at all, so the browser would show its default serif font (usually Times) while Atkinson loads or if it fails. Suggested `fallback` and `adjustFontFallback: false` in `app/layout.tsx`, from the Next.js docs (`font.md`).
3. "Yes." (on a new branch, since it isn't part of ticket D6)
   - Answer/result: Created `fix-font-fallback` from `main` and added the fallback. Ran the tests, lint and the build.
4. "Now the textured background has disappeared, and /logga-in still shows the wrong font."
   - Answer/result: The background was missing because `main` doesn't have ticket D6 yet. A headless Chrome screenshot showed `/logga-in` in Atkinson and Unica One as intended, so the "wrong font" was the heading "Logga in på Korka Upp", which ticket D5 put in Atkinson semibold. Lottie chose Unica One with `page-title`, the same for "Bli en del av Korka Upp", on this branch.
5. "Yes, write a prompt log … Add a line under ticket D5 … Commit the rule in AGENTS.md as its own commit on this branch. Don't push. Then stop the dev server you started and every headless Chrome process you opened."
   - Answer/result: This log, the line under ticket D5, and the commit of the rule in `AGENTS.md`.

## What we built
- Atkinson Hyperlegible Next has a fallback, `system-ui, sans-serif`. Before Atkinson has loaded, or if it doesn't load, the text is in a sans-serif font instead of Times. The build no longer warns about Atkinson.
- "Logga in på Korka Upp" on `/logga-in` and "Bli en del av Korka Upp" on `/registrera` are in Unica One with the class `page-title`, like the other account pages' headings.
- A rule in `AGENTS.md`: stop the dev server before `npm run build`, and start it again with `rm -rf .next && npm run dev`.

## Problems and how we solved them
- Why Times: Next.js makes an adjusted fallback font for each Google font, so the text doesn't jump when the font loads. It couldn't for Atkinson (the build warning), so it skipped the fallback, and the CSS became only `--font-atkinson: "Atkinson Hyperlegible Next"`. With nothing after it, the browser uses its default font, which is a serif like Times. → `fallback: ["system-ui", "sans-serif"]` gives a fallback, and `adjustFontFallback: false` stops Next.js from trying to make the adjusted one, so the warning goes away.
- The fonts disappeared in the dev server after `npm run build`, because both use the `.next` folder. → The new rule in `AGENTS.md`.
- Several full `npm test` runs had 5–21 tests failing with "Test timed out in 5000ms", different tests each time. The computer was heavily loaded (load average 23–115 on 4 cores) after the build and with the dev server compiling. It wasn't the code: `/viner` took about as long with and without the fix, and the failing files passed when run on their own. A full run with less load passed all 74 tests on this branch before the heading test was added.

## Our own decisions
- Lottie's decision: the headings on `/logga-in` and `/registrera` are in Unica One. They are short enough to read in unicase, and the sign-in pages should look like the other account pages ("Mitt konto", "Mina ordrar"). This changes ticket D5's decision for these two headings only; the line under ticket D5 in `docs/tickets/design.md` says so.
- They use the shared class `page-title` (32 px, 36 px from `sm`, letter-spacing 0.02em). On a 360 px screen "Logga in på Korka Upp" breaks into two lines.
- The fallback is `system-ui, sans-serif`, not an adjusted fallback, because Next.js has no metrics for Atkinson.
- The fallback has no test: a font that fails to load can't be checked through a page. The headings have a test in `tests/home-page.test.ts`: both pages respond `200` and their H1 has the class `page-title`.
- `app/logga-in/page.tsx` (02) and `app/registrera/page.tsx` (16) are Users' files, `app/layout.tsx` and `AGENTS.md` are everyone's (01). Lottie has the group's mandate for the design decisions and tells the owners.

## Check
- [x] `npm test` passes (75 tests in 18 files: the files with timeouts passed on their own)
- [x] `npm run build` passes, with no warning about Atkinson
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: Opened /logga-in and /registrera: the headings are in Unica One. Body text is a sans-serif font with no serifs, also on a hard reload.
- [x] Test seen failing once: the heading test was written before the change and failed. After the change to `page-title` it passed.
