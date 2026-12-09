# Fix: the corkscrew favicon and the share images

**Owner:** Products/Lottie   **Branch:** `main` (no ticket)   **Date:** 2026-12-08

## Prompts
Translated from Swedish and summarized. The images were made with Gemini and cropped by Claude in the chat.

1. Lottie asked for a favicon that shows when a link to the shop is shared.
   - Answer/result: A share image `app/opengraph-image.png` (1200×630) with the alt text "Korka Upp – noggrant utvalda viner" in `app/opengraph-image.alt.txt`, and `metadataBase` in `app/layout.tsx`, so `og:image` and `twitter:image` get a full address (ef99095).
2. No text in the image: the apps show the title and the description themselves, and they crop the image.
   - Answer/result: The image without text, with the motif centred (9ff43b5).
3. The orange wine for the home page.
   - Answer/result: The share image shows orange wine instead of red (66b7ee5).
4. The corkscrew for /viner.
   - Answer/result: `app/viner/opengraph-image.png` (1200×630), a corkscrew opening a bottle, with the alt text "En vinflaska som korkas upp med en korkskruv" (550ad22). The favicon became the corkscrew opening the bottle (1e21056), and the Apple icon the corkscrew on cream (72198ff).

## What we built
- `app/favicon.ico` (16 and 32 px): a corkscrew opening the bottle. It replaces the cork in a wine bottle from 6076857; `app/icon.png` and the old `app/apple-icon.png` were removed.
- `app/apple-icon.png` (180×180): the corkscrew on cream.
- `app/opengraph-image.png` (1200×630): a bottle and two glasses of orange wine on the paper, with no text. Alt text: "Korka Upp – noggrant utvalda viner".
- `app/viner/opengraph-image.png` (1200×630): a corkscrew in the cork of a bottle. Alt text: "En vinflaska som korkas upp med en korkskruv". It applies to /viner and the wine pages, since `app/viner/[slug]` has no share image of its own.
- `metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000")` in `app/layout.tsx`: the shop's address on Vercel, localhost locally. `||` like `lib/stripe.ts`, so an empty `SITE_URL=` also falls back.

## Our own decisions
- No text in the share images, since the apps show the title and the description themselves and crop the image.
- The orange wine for the home page, the corkscrew for /viner.

## Check
- [ ] `npm test`: Not recorded
- [x] `npm run build` passes (run 2026-12-09): `/opengraph-image.png` and `/viner/opengraph-image.png` are built as static routes
- [x] `npm run lint` passes (run 2026-12-09)
- [x] Checked by hand by Lottie: the corkscrew favicon shows in the tab, and the share images look right, with a different image for `/` and `/viner`.
- [ ] Test seen failing once: Not recorded (no test was added)
