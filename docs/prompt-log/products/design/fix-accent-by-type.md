# Fix: the accent colour follows the wine type

**Owner:** Products/Lottie   **Branch:** `accent-by-type` (no ticket)   **Date:** 2026-12-08

## Prompts
Translated from Swedish.

1. "The accent colour should follow the wine type. Show the plan first." Add `--color-accent` in `app/globals.css`, wine red (#6a1f35) by default, and use it for `btn-primary`, the focus ring, "Bara X kvar", the page links and other accent details. Each wine type gets a darker accent: red #6a1f35, white #6b5a12, rosé #9c2f55, sparkling #7a5c0f, dessert #8a4a12, orange #a13d0b, alcohol-free #3f6343, each checked for at least 4.5:1. The type's accent on `/viner?typ=…` and on a wine's page, wine red everywhere else (including the banner and the logo's dot). Don't change the glass colours in the round buttons. Screenshots of `/viner?typ=vitt`, `/viner?typ=rose`, Dom Pérignon and Tignanello, with hover and focus. Write this log, run test, build and lint, commit on `accent-by-type` without a push.
   - Answer/result: A plan with the contrast table, the files and three questions: the heart (`FavoriteButton`, another role's file), the page links (they had no wine red) and two new test checks.
2. "OK. The heart stays wine red, don't change FavoriteButton. Yes, accent on hover and focus on the page links. Yes, add the two test checks. Commit on accent-by-type without a push."
   - Answer/result: Built it, saw the new tests fail once, took the screenshots, ran the tests, the build and lint.

## What we built
- `--color-accent` in its own `@theme` block (not `inline`), so `bg-accent`, `text-accent` and the others become `var(--color-accent)` and follow the value on the nearest element.
- Each wine type in `lib/wine-types.ts` has an `accent`. `accentStyle(type)` gives `{ "--color-accent": … }` for a known type, otherwise nothing.
- `/viner?typ=…` sets it on the list (heading, filters, cards, page links), and `/viner/[slug]` sets it on the whole page from the wine's type.
- In the accent: `btn-primary` (hover 20 % darker with `color-mix`), the focus rings of the buttons, fields and search box, the card's hover border, focus ring and "Bara X kvar", "Slutsåld" and the taste bars on the wine page, the stars, the review form's radio buttons and error, and the page links (hover and focus).
- Unchanged and still wine red: the banner, the logo's dot, the header's links and cart count, the heart, the home page's glass colours, and `/`, `/sok`, the cart, the checkout and the account pages.

## Contrast (WCAG)
Paper `#fbf8f3` (cream with the white veil), white `#fff`, light text `#f5ede1` on the accent.

| Type | Accent | Paper | White | Light text | Hover with light text |
|---|---|---|---|---|---|
| Red | #6a1f35 | 10.66 | 11.29 | 9.72 | 11.60 |
| White | #6b5a12 | 6.40 | 6.78 | 5.84 | 7.76 |
| Rosé | #9c2f55 | 6.72 | 7.12 | 6.13 | 8.10 |
| Sparkling | #7a5c0f | 5.89 | 6.24 | 5.37 | 7.22 |
| Dessert | #8a4a12 | 6.46 | 6.84 | 5.89 | 7.88 |
| Orange | #a13d0b | 6.22 | 6.59 | 5.67 | 7.61 |
| Alcohol-free | #3f6343 | 6.44 | 6.82 | 5.88 | 7.84 |

## Problems and how we solved them
- With `@theme inline`, Tailwind writes the colour itself into the class, so it can't be changed for one part of the page → the accent is in a separate `@theme` block without `inline`.
- `btn-primary`'s hover was a fixed darker wine red (#521628) → `color-mix(in srgb, var(--color-accent), black 20%)`, so every type gets its own darker hover.
- The Chrome extension wasn't connected → the screenshots were taken with headless Chrome over the DevTools protocol, from a script outside the project.
- Only the red wines have more than 12 wines, so the page links could only be checked on `/viner?typ=rott` and `/viner`. They use the same `accent` classes as everything else.

## Our own decisions
- The heart (`FavoriteButton`, another role's file) stays wine red.
- The page links had no wine red before; they now get the accent on hover and a focus ring in it.
- Dom Pérignon is sold out, so its page shows "Slutsåld" and the taste bars in the sparkling accent, and no `btn-primary`. A white wine's page (Sancerre) was checked for the button instead.

## Check
- [x] `npm test` passes
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked in the browser: `/viner?typ=vitt`, `/viner?typ=rose`, Dom Pérignon, Tignanello; hover and Tab focus on "Visa viner", "Sortera", a card and the page links; the banner and the logo's dot are wine red on every page
- [x] Test seen failing once: `accentStyle` always returned nothing, and both accent checks failed
