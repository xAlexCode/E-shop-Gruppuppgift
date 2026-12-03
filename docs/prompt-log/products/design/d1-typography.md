# D1: New typography

**Owner:** Products/Lottie   **Branch:** `19-typography`   **Date:** 2026-12-02

## Prompts
Translated from Swedish.
Ticket numbers are written as D1–D6; the branch names keep the old numbers 19–24.

1. "Ticket D1 (the typography). Create the branch 19-typography from design-tickets. Read ticket D1 and show me the plan. Wait for my OK before you write code. Then build the ticket, run npm test, npm run build and npm run lint, see a test fail once, and fill in the prompt log. Tell me when to check by hand, and wait."
   - Answer/result: A plan. Atkinson Hyperlegible Next replaces DM Sans and Unica One is added, both with `next/font/google` in `app/layout.tsx`. `globals.css` gets `--font-display` and one class, `page-title`, for the short H1s: Unica One, 36 px on mobile, 48 px from `sm`, letter-spacing 0.02em. The logo in the header and the footer gets `font-display` at 36 px. The eight short H1s swap `font-serif text-5xl` for `page-title`. The other headings and product names keep Instrument Serif. One new test in `tests/home-page.test.ts`.
2. "ok kör"
   - Answer/result: Built the ticket as planned. The first test run failed for every test because the dev server on port 3000 had stopped. The AI started a new dev server in the background.
3. "Use the dev server you started. Run npm test, npm run build and npm run lint, see the logo test fail once, fill in the prompt log and tell me when to check by hand. Leave the server running."
   - Answer/result: Fixed the font weights (see Problems), ran the tests, the build and lint, broke the logo link once to see the test fail, and wrote this log.
4. "One change before you commit: the headings (page-title) are bigger than the logo on desktop, and it looks off. The logo should be the biggest. Make page-title 32 px on mobile and 36 px from sm, and the logo 36 px on mobile and 40 px from sm. The ticket's minimum of 32 px still applies."
   - Answer/result: Changed `page-title` in `globals.css` and the logo's classes in the header and the footer.
5. "You can make the logo itself bigger too."
   - Answer/result: The logo became 40 px on mobile and 48 px from `sm`; `page-title` stays 32/36 px.

## What we built
- The body text on the whole site is in Atkinson Hyperlegible Next instead of DM Sans. Only the variable in `globals.css` changed, so no component had to change for it.
- The logo "Korka Upp." in the header and the footer is in Unica One, 40 px on mobile and 48 px from `sm`, and the header logo is still a link to `/`.
- The short page headings are in Unica One: "Alla viner" and the type headings on `/viner`, "Mitt konto", "Mina ordrar", "Mina recensioner", "Dina favoriter", "Din varukorg", "Kassan" and "Orderbekräftelse".
- Product names, H2 and H3, and the long H1s (the wine's name, the hero, "Logga in på Korka Upp", "Bli en del av Korka Upp", "Vinet hittades inte") stay in Instrument Serif.

## Problems and how we solved them
- `weight: "400 600"` (a range, as the Next.js docs show for variable fonts) gave a 500: "Unknown weight 400 600 for font Atkinson Hyperlegible Next" → a list of the weights the site uses instead: `["400", "500", "600"]`.
- Next.js warns "Failed to find font override values for font Atkinson Hyperlegible Next" in dev and in the build. It has no measurements for this new font, so it can't make a fallback font with the same size, and the text can shift a little while the font loads. Only a warning; the build passes.
- The first `npm test` failed with "connection refused" for every test, because the dev server on port 3000 had stopped → started `npm run dev` again and ran the tests against it.
- "Orderbekräftelse" at 48 px is too wide for a 360 px screen → `page-title` got a smaller size on mobile (now 32 px, see Our own decisions).

- After the size change the page still showed the old sizes: the dev server kept sending a CSS file built before the change, even after a restart. Turbopack's cache in `.next/dev` hadn't noticed the change to `globals.css` → stopped the server, deleted `.next/dev` (only generated files) and started it again. Then the CSS had the new sizes.

## Our own decisions
- One class, `page-title`, made with `@utility` in `globals.css`, instead of four classes on each H1. Each page only swaps `font-serif text-5xl` for `page-title`, and the size and spacing are in one place.
- Lottie's decision after looking at the page: the logo is always the biggest text in the header. At first `page-title` was 36 px on mobile and 48 px from `sm`, bigger than the 36 px logo on desktop, which looked off. Now `page-title` is 32 px on mobile and 36 px from `sm`, and the logo 36 px on mobile and 40 px from `sm`. Both are still at least 32 px. After that Lottie made the logo bigger still: 40 px on mobile and 48 px from `sm`.
- Atkinson loads 400, 500 and 600, because the site uses `font-medium` and `font-semibold` but nothing heavier.
- The test is in `tests/home-page.test.ts` (ours, from ticket 08), not in `tests/home.test.ts`, which Alexandra owns.
- The fonts themselves are not tested: the HTML only shows generated class names, so a test would prove nothing. They are checked by hand.
- Files owned by others, changed by one class name each: `app/layout.tsx`, `app/globals.css`, `Header.tsx`, `Footer.tsx` (Everyone), the H1 on `/konto` and `/favoriter` (Users), and on `/varukorg`, `/kassa`, `/order/[uuid]` and `/konto/ordrar` (Orders). Tell Users and Orders before the merge.

## Check
- [x] `npm test` passes (72 tests in 18 files)
- [x] `npm run build` passes (one warning about the fallback font, see above)
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: the logo, and a click on it; `/viner` and `/viner?typ=rott`; a wine, where the name is still in Instrument Serif; "Rött" and "Lägg i varukorg" for å, ä and ö; the mobile view at 360 px
- [x] Test seen failing once: the AI changed the header logo's `href="/"` to `href="/viner"`, and "D1: the typography > the logo Korka Upp is still a text link to /" failed. With `/` back, it passed.
