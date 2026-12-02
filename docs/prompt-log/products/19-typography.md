# 19: New typography

**Owner:** Products/Lottie   **Branch:** `19-typography`   **Date:** 2026-12-02

## Prompts
Translated from Swedish.

1. "Ticket 19 (the typography). Create the branch 19-typography from design-tickets. Read ticket 19 and show me the plan. Wait for my OK before you write code. Then build the ticket, run npm test, npm run build and npm run lint, see a test fail once, and fill in the prompt log. Tell me when to check by hand, and wait."
   - Answer/result: A plan. Atkinson Hyperlegible Next replaces DM Sans and Unica One is added, both with `next/font/google` in `app/layout.tsx`. `globals.css` gets `--font-display` and one class, `page-title`, for the short H1s: Unica One, 36 px on mobile, 48 px from `sm`, letter-spacing 0.02em. The logo in the header and the footer gets `font-display` at 36 px. The eight short H1s swap `font-serif text-5xl` for `page-title`. The other headings and product names keep Instrument Serif. One new test in `tests/home-page.test.ts`.
2. "ok kör"
   - Answer/result: Built the ticket as planned. The first test run failed for every test because the dev server on port 3000 had stopped. The AI started a new dev server in the background.
3. "Use the dev server you started. Run npm test, npm run build and npm run lint, see the logo test fail once, fill in the prompt log and tell me when to check by hand. Leave the server running."
   - Answer/result: Fixed the font weights (see Problems), ran the tests, the build and lint, broke the logo link once to see the test fail, and wrote this log.

## What we built
- The body text on the whole site is in Atkinson Hyperlegible Next instead of DM Sans. Only the variable in `globals.css` changed, so no component had to change for it.
- The logo "Korka Upp." in the header and the footer is in Unica One, 36 px, and the header logo is still a link to `/`.
- The short page headings are in Unica One: "Alla viner" and the type headings on `/viner`, "Mitt konto", "Mina ordrar", "Mina recensioner", "Dina favoriter", "Din varukorg", "Kassan" and "Orderbekräftelse".
- Product names, H2 and H3, and the long H1s (the wine's name, the hero, "Logga in på Korka Upp", "Bli en del av Korka Upp", "Vinet hittades inte") stay in Instrument Serif.

## Problems and how we solved them
- `weight: "400 600"` (a range, as the Next.js docs show for variable fonts) gave a 500: "Unknown weight 400 600 for font Atkinson Hyperlegible Next" → a list of the weights the site uses instead: `["400", "500", "600"]`.
- Next.js warns "Failed to find font override values for font Atkinson Hyperlegible Next" in dev and in the build. It has no measurements for this new font, so it can't make a fallback font with the same size, and the text can shift a little while the font loads. Only a warning; the build passes.
- The first `npm test` failed with "connection refused" for every test, because the dev server on port 3000 had stopped → started `npm run dev` again and ran the tests against it.
- "Orderbekräftelse" at 48 px is too wide for a 360 px screen → `page-title` is 36 px on mobile and 48 px from `sm`.

## Our own decisions
- One class, `page-title`, made with `@utility` in `globals.css`, instead of four classes on each H1. Each page only swaps `font-serif text-5xl` for `page-title`, and the size and spacing are in one place.
- The logo is 36 px (`text-4xl`), just over the ticket's minimum of 32 px.
- Atkinson loads 400, 500 and 600, because the site uses `font-medium` and `font-semibold` but nothing heavier.
- The test is in `tests/home-page.test.ts` (ours, from ticket 08), not in `tests/home.test.ts`, which Alexandra owns.
- The fonts themselves are not tested: the HTML only shows generated class names, so a test would prove nothing. They are checked by hand.
- Files owned by others, changed by one class name each: `app/layout.tsx`, `app/globals.css`, `Header.tsx`, `Footer.tsx` (Everyone), the H1 on `/konto` and `/favoriter` (Users), and on `/varukorg`, `/kassa`, `/order/[uuid]` and `/konto/ordrar` (Orders). Tell Users and Orders before the merge.

## Check
- [x] `npm test` passes (72 tests in 18 files)
- [x] `npm run build` passes (one warning about the fallback font, see above)
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: the logo, and a click on it; `/viner` and `/viner?typ=rott`; a wine, where the name is still in Instrument Serif; "Rött" and "Lägg i varukorg" for å, ä and ö; the mobile view at 360 px
- [x] Test seen failing once: the AI changed the header logo's `href="/"` to `href="/viner"`, and "19: the typography > the logo Korka Upp is still a text link to /" failed. With `/` back, it passed.
