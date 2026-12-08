# Fix: the accent colour follows the wine type

**Owner:** Products/Lottie   **Branch:** `accent-by-type` (no ticket)   **Date:** 2026-12-08

## Prompts
Translated from Swedish.

1. "The accent colour should follow the wine type. Show the plan first." Add `--color-accent` in `app/globals.css`, wine red (#6a1f35) by default, and use it for `btn-primary`, the focus ring, "Bara X kvar", the page links and other accent details. Each wine type gets a darker accent: red #6a1f35, white #6b5a12, rosé #9c2f55, sparkling #7a5c0f, dessert #8a4a12, orange #a13d0b, alcohol-free #3f6343, each checked for at least 4.5:1. The type's accent on `/viner?typ=…` and on a wine's page, wine red everywhere else (including the banner and the logo's dot). Don't change the glass colours in the round buttons. Screenshots of `/viner?typ=vitt`, `/viner?typ=rose`, Dom Pérignon and Tignanello, with hover and focus. Write this log, run test, build and lint, commit on `accent-by-type` without a push.
   - Answer/result: A plan with the contrast table, the files and three questions: the heart (`FavoriteButton`, another role's file), the page links (they had no wine red) and two new test checks.
2. "OK. The heart stays wine red, don't change FavoriteButton. Yes, accent on hover and focus on the page links. Yes, add the two test checks. Commit on accent-by-type without a push."
   - Answer/result: Built it, saw the new tests fail once, took the screenshots, ran the tests, the build and lint.
3. "Further work on accent-by-type. Show the plan first." Each product card sets `--color-accent` from its own wine's type on every page (home, "Alla viner", /sok, /favoriter, every filter): the hover border, the focus ring, "Bara X kvar" and the buy button follow the wine. The default accent, outside a wine, is anthracite (#2a2926) instead of wine red: the banner, the header's buttons and focus rings, the checkout, the cart, login, register, the account, the search button, "Sortera", "Visa viner" and the page links. The logo's dot, the heart and the home page's glass colours don't change. Check the contrast for anthracite and its hover (lighter if darker can't be seen). Update the tests, screenshots of /, "Alla viner", /viner?typ=vitt, the cart and /logga-in, update this log, commit without a push.
   - Answer/result: A plan with the contrast for anthracite and five questions: the text links' hover (anthracite on anthracite doesn't show), the error messages, `/favoriter`'s rows, the other roles' files and "Utvalt med omsorg".
4. "OK. 1: Text links get hover:underline underline-offset-4, and +/− get hover:bg-line. 2: Error messages stay wine red (text-wine), the review form too. 3: Yes, FavoriteRow gets the wine's accent. 4: Yes, change those files and swap bg-wine for bg-accent. List in the log exactly what changed in every file someone else owns. 5: 'Utvalt med omsorg' becomes anthracite. The logo's dot and the heart stay wine red. Commit on accent-by-type without a push."
   - Answer/result: Built it, saw the new card tests fail once, took the screenshots, ran the tests, the build and lint.
5. "The last thing on this branch: a hover with a lift and a coloured glow on the buttons." `btn-primary`, `btn-secondary` and the card's buy button lift 1–2 px on hover and get a soft glow in their own accent colour (`box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 35%, transparent)`). The round wine glass buttons on the home page get a glow in their own glass colour. No lift with `prefers-reduced-motion`, but the glow shows. The Tab focus ring stays a clear ring. Disabled buttons and "Slutsåld" don't react. Check that the lift doesn't make anything jump. Screenshots of hover on a white wine's button, an anthracite button and the wine glasses. Update the log and commit without a push.
   - Answer/result: A plan and three questions: should the glasses lift too, should the search arrow inside the search box react, and should the age question's "Ja" and the empty states' links become `btn-primary`.
6. "OK. 1: The glasses lift 2 px too, and get the glow in their glass colour. 2: Yes, the search arrow in the search box gets neither lift nor glow, only the lighter colour. 3: Yes, swap the age question's 'Ja' and the empty states' links to btn-primary, and list the changes in others' files in the log. Commit without a push."
   - Answer/result: Built it, measured the layout and took the screenshots, ran the tests, the build and lint.
7. "Two adjustments, then the branch is done: 1. The age question's 'Nej' becomes btn-secondary, so 'Ja' and 'Nej' have the same shape and size. 2. The wine glasses glow in their wine type's accent colour (the same as accentStyle(type) gives) instead of the glass's pale colour, so the glow shows as clearly around every glass. Screenshots of hover on the white, rosé and red glass, and of the age question. Update the log and commit without a push."
   - Answer/result: A short plan and one question: the buttons get the same height and shape, but the width follows the text. Should they be exactly as wide (`min-w-28`)?
8. "OK. Yes, give both min-w-28 so they are as wide."
   - Answer/result: Built it, took the screenshots, ran the tests, the build and lint.

## What we built
Fourth round:
- The age question's "Ja" (`btn-primary`) and "Nej" (`btn-secondary`) both have `min-w-28`: 112 × 48 px, the same 6 px corners, and the same hover with lift and glow.
- The wine glass circles glow in their wine type's accent colour (`type.accent` from `lib/wine-types.ts`, the same as `accentStyle` gives) instead of the pale glass colour. The variable is renamed `--glow`. The wine in the glass still has its glass colour.

Third round (lift and glow):
- `btn-primary` and `btn-secondary` (so also the card's "Lägg i varukorg") lift 2 px on hover and get a glow in their own accent colour, 35 % of it: olive on a white wine's card, anthracite outside a wine. The glow replaces `btn-secondary`'s small shadow while hovered. The transition (150 ms) covers the colour, the shadow and the lift.
- Only buttons that can be used react (`:not(:disabled)`). "Slutsåld" (`btn-sold-out`) has no hover at all.
- With `prefers-reduced-motion: reduce` there is no lift, but the glow shows.
- The search arrow inside the search box (home page and `/sok`) neither lifts nor glows, it only gets the lighter colour (`.search-box button:not(:disabled):hover`).
- The wine glass circles on the home page lift 2 px and glow in their own glass colour, through a `--glass` variable on the circle and Tailwind's `group-hover:`. `motion-reduce:group-hover:translate-y-0` keeps them still with reduced motion. `GLASS_COLORS` is unchanged.
- The focus ring is an `outline`, so the glow and the lift don't change it.

Second round (anthracite default, each card its own wine):
- The default accent is anthracite `#2a2926`, with `--color-accent-hover: #555451` (20 % lighter) for `btn-primary`. `accentStyle(type)` sets both the type's accent and its hover (20 % darker), because a variable built from another variable is worked out where it is declared.
- Every product card and every row on `/favoriter` sets the accent from its own wine's type, on every page. On `/viner` without a type the cards have their own colours, while "Visa viner", "Sortera" and the page links are anthracite.
- The banner, the cart count, every `btn-primary` outside a wine (the search buttons, "Visa viner", login, register, the cart, the checkout) and the focus rings are anthracite. The logo's dot, the heart and the error messages are wine red.
- `btn-secondary` and the page links are underlined on hover (offset 4 px), because anthracite text that turns anthracite doesn't change.

First round:
- `--color-accent` in its own `@theme` block (not `inline`), so `bg-accent`, `text-accent` and the others become `var(--color-accent)` and follow the value on the nearest element.
- Each wine type in `lib/wine-types.ts` has an `accent`. `accentStyle(type)` gives `{ "--color-accent": … }` for a known type, otherwise nothing.
- `/viner?typ=…` sets it on the list (heading, filters, cards, page links), and `/viner/[slug]` sets it on the whole page from the wine's type.
- In the accent: `btn-primary` (hover 20 % darker with `color-mix`), the focus rings of the buttons, fields and search box, the card's hover border, focus ring and "Bara X kvar", "Slutsåld" and the taste bars on the wine page, the stars, the review form's radio buttons and error, and the page links (hover and focus).
- Unchanged and still wine red (first round): the banner, the logo's dot, the header's links and cart count, the heart, the home page's glass colours, and `/`, `/sok`, the cart, the checkout and the account pages.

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

## Contrast for anthracite (WCAG)

| | Contrast |
|---|---|
| #2a2926 against the paper | 13.73 |
| #2a2926 against white | 14.55 |
| Light text on #2a2926 | 12.53 |
| Hover 20 % darker, #22211e, against #2a2926 | 1.11 (can't be seen, not used) |
| Hover 20 % lighter, #555451, against #2a2926 | 1.92 |
| Light text on #555451 | 6.52 |

## Changes in files other roles own
- `components/Header.tsx`: the banner `bg-wine` → `bg-accent` (anthracite). The links' hover and Tab focus `hover:text-wine focus-visible:text-wine` → `underline-offset-4 hover:underline focus-visible:underline` (the constant `hoverWine` renamed `hoverLink`, with its comment). The logo's dot is unchanged (`text-wine`).
- `components/CartCount.tsx`: the badge `bg-wine` → `bg-accent`.
- `components/AgeQuestion.tsx`: the "Ja" button `bg-wine` → `bg-accent`.
- `components/ResendEmailButton.tsx`: "Skicka igen" `border-wine text-wine` → `border-accent text-accent`.
- `components/AccountMenu.tsx`: the links `hover:text-wine` → `underline-offset-4 hover:underline`.
- `components/CartContents.tsx`: the − and + buttons `enabled:hover:text-wine` → `enabled:hover:bg-line`.
- `components/FavoriteRow.tsx`: the row gets `style={accentStyle(wine.type)}` (new import from `lib/wine-types`, and a comment line), and "Slutsåld" `text-wine` → `text-accent`.
- `app/registrera/page.tsx`: the "Har du redan ett konto? Logga in" link's border `border-wine` → `border-accent`.
- `app/favoriter/page.tsx`: the empty state's link `bg-wine` → `bg-accent`.
- `app/konto/ordrar/page.tsx`: the empty state's link `bg-wine` → `bg-accent`. An order row's hover `hover:text-wine` → `underline-offset-4 hover:underline`.
- `app/konto/recensioner/page.tsx`: the empty state's link `bg-wine` → `bg-accent`. The wine name's hover `hover:text-wine` → `underline-offset-4 hover:underline`.
- `app/viner/[slug]/not-found.tsx`: "404" `text-wine` → `text-accent`, and the link `bg-wine` → `bg-accent`.
- `app/page.tsx`: "Utvalt med omsorg" `text-wine` → `text-accent`.
- Not changed, but their `btn-primary`, `btn-secondary` and `field` look comes from `app/globals.css` and is now anthracite outside a wine: `LoginForm`, `RegisterForm`, `CheckoutForm`, `app/kassa/page.tsx`, `CartContents` ("Till kassan"), `app/sok/page.tsx`, `AddToCartButton`. The error messages in `LoginForm`, `RegisterForm` and `CheckoutForm` stay `text-wine`, and `FavoriteButton` is unchanged.

Third round:
- `app/page.tsx`: the wine glass link gets `group`, and the circle gets `transition-[box-shadow,transform] duration-150 group-hover:-translate-y-0.5 group-hover:shadow-[…--glass…] motion-reduce:group-hover:translate-y-0` and `style={{ "--glass": … }}` (import of `CSSProperties` from `react`, and a comment).
- `components/AgeQuestion.tsx`: "Ja" `cursor-pointer bg-accent px-8 py-3 font-semibold text-cream` → `btn-primary`. "Nej" is unchanged.
- `app/favoriter/page.tsx`: "Hitta en favorit" `mt-6 inline-block bg-accent px-7 py-3 text-sm font-semibold text-white` → `btn-primary mt-6`.
- `app/konto/ordrar/page.tsx`: "Se alla viner" `mt-6 inline-block bg-accent px-7 py-3 text-sm font-semibold text-white` → `btn-primary mt-6`.
- `app/konto/recensioner/page.tsx`: "Se alla viner" the same → `btn-primary mt-6`.
- `app/viner/[slug]/not-found.tsx`: "Se alla viner" `mt-8 inline-block bg-accent px-6 py-3 text-white hover:opacity-90` → `btn-primary mt-8`.

Fourth round:
- `components/AgeQuestion.tsx`: "Ja" `btn-primary` → `btn-primary min-w-28`. "Nej" `cursor-pointer border border-line px-8 py-3 font-semibold` → `btn-secondary min-w-28`.
- `app/page.tsx`: the circle's `style={{ "--glass": GLASS_COLORS[type.value] }}` → `style={{ "--glow": type.accent }}`, `var(--glass)` → `var(--glow)` in its shadow class, and the comment above it.

## Problems and how we solved them
- Third round: Chrome reports the glass circle's `transform` as `none` on hover, because Tailwind v4 lifts with the CSS property `translate` → checked `translate` instead: `0px -2px`, and `0px` with reduced motion.
- In the second round, `btn-secondary`'s hover (accent text) and the page links' hover (accent border and text) didn't show in anthracite. `bg-line`, as on +/−, gives the sparkling accent only 4.27:1 → they are underlined on hover instead, like the text links.
- The dev server kept the old CSS after a change in `globals.css` → restarted it with `rm -rf .next && npm run dev`.
- With `@theme inline`, Tailwind writes the colour itself into the class, so it can't be changed for one part of the page → the accent is in a separate `@theme` block without `inline`.
- `btn-primary`'s hover was a fixed darker wine red (#521628) → `color-mix(in srgb, var(--color-accent), black 20%)`, so every type gets its own darker hover.
- The Chrome extension wasn't connected → the screenshots were taken with headless Chrome over the DevTools protocol, from a script outside the project.
- Only the red wines have more than 12 wines, so the page links could only be checked on `/viner?typ=rott` and `/viner`. They use the same `accent` classes as everything else.

## Our own decisions
- The heart (`FavoriteButton`, another role's file) stays wine red.
- The page links had no wine red before; they now get the accent on hover and a focus ring in it.
- Fourth round: replaces two third-round decisions: "Nej" no longer keeps its square border, and the glasses no longer glow in their pale glass colour.
- Third round: the 404 page's "Se alla viner" also became `btn-primary`, like the empty states' links, so every button-looking link reacts the same way. The age question's "Nej" keeps its square border, so "Ja" now has rounded corners and "Nej" doesn't.
- Third round: the glow follows the formula (35 % of the colour), so it is faint around the pale glasses (white, rosé, sparkling) and clearer around red.
- Third round: no new test. It is only CSS, with no new route or HTML to fetch, and AGENTS.md says not to add code only to test. The check is the measurement in the browser.
- The review form's error message is back to `text-wine`, like the other error messages.
- Dom Pérignon is sold out, so its page shows "Slutsåld" and the taste bars in the sparkling accent, and no `btn-primary`. A white wine's page (Sancerre) was checked for the button instead.

## Check
- [x] `npm test` passes
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked in the browser, first round: `/viner?typ=vitt`, `/viner?typ=rose`, Dom Pérignon, Tignanello; hover and Tab focus on "Visa viner", "Sortera", a card and the page links
- [x] Checked in the browser, second round: `/`, `/viner`, `/viner?typ=vitt`, `/varukorg` with one wine, `/logga-in`; anthracite banner, cart count and buttons, hover #555451 on the search button, "Visa viner" and "Till kassan"; a red and a white card's hover border; Tab focus on "Sortera", a card and "Logga in"; underline on the header links, "Sortera", "Ny här? Skapa ett konto" and "Nästa"; `bg-line` on +; the logo's dot and the hearts wine red
- [x] Checked in the browser, third round: hover on a white wine's "Lägg i varukorg" and "Visa viner" on `/viner?typ=vitt`, on the anthracite "Sortera", "Visa viner" and "Logga in", and on the white, red and rosé glasses: each lifts 2 px and glows in its colour. The boxes of every other element on the page are the same before and during hover, so nothing jumps. The search arrow and "Slutsåld" don't react. Tab focus on a card's button still has the 2 px ring in the accent. With reduced motion there is no lift, but the glow is there
- [x] Checked in the browser, fourth round: the age question (without the `age_ok` cookie): "Ja" and "Nej" both 112 × 48 px with 6 px corners, and "Nej" lifts, glows and is underlined on hover. Hover on the white, rosé and red glasses: each glows in its type's accent (#6b5a12, #9c2f55, #6a1f35 at 35 %)
- [x] Test seen failing once: `accentStyle` always returned nothing, and both accent checks failed. Second round: the card's style removed, and both card checks failed
