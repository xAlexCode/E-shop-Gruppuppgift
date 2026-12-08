# Design (Products)

Optional extra work beyond the assignment, done by Products after stage 1. The tickets use the prefix D so that stage 2 can continue the numbering at 19. In commits and PRs #34–#40 (except #37) they were called 19–24.

A small visual polish that makes Korka Upp feel like a personal, warm wine shop instead of a generic catalogue. Not a redesign.

Applies to every ticket in this file:
- Structure, links, product data, filter behaviour and business logic don't change. No new npm packages.
- What the customer sees is in Swedish; code, comments and docs are in English.
- WCAG AA: 4.5:1 for text, 3:1 for large text and for the borders of controls.
- Checked on mobile (360 px) and desktop: nothing overlaps, no text is cut off, no horizontal scroll.
- Several tickets change files other roles own. The owner is named in each ticket: ask them before the change and tell them what changed.

## D1: New typography
**Owner:** Products   **User stories:** –   **Blocked by:** nothing

### What to build
The shop gets three typefaces, each with one job. **Unica One** is used for the text logo "Korka Upp." in the header and the footer, and for short page headings (H1): "Alla viner" and the type headings such as "Rött" on `/viner`, "Mitt konto", "Mina ordrar", "Mina recensioner", "Dina favoriter", "Din varukorg", "Kassan" and "Orderbekräftelse". These are at least 32 px with a letter-spacing of 0.02em. The logo stays text and a link to `/`. **Atkinson Hyperlegible Next** replaces DM Sans as the body text on the whole site. **Instrument Serif** stays for product names, quotes and the other headings (H2, H3 and long H1s such as the wine's name, the hero's "Gott vin. Fina ögonblick.", "Logga in på Korka Upp" and "Bli en del av Korka Upp"), because unicase is hard to read in longer text.

The fonts are loaded with `next/font/google` in the root layout as today, with only the weights in use (Atkinson: 400, 500, 600; Unica One and Instrument Serif: 400). They are connected to the font variables in `globals.css` (`--font-sans`, `--font-serif` and a new `--font-display`), so the body text changes everywhere without touching the components. The short H1s get the new class in place of `font-serif`.

### Files owned by others
- `app/layout.tsx`, `app/globals.css`, `Header.tsx`, `Footer.tsx`: Everyone (ticket 01)
- H1 on `/konto` (05) and `/favoriter` (18): Users
- H1 on `/varukorg` (11), `/kassa` (13), `/order/[uuid]` (14) and `/konto/ordrar` (15): Orders

### Acceptance criteria
- [x] The logo "Korka Upp." in the header and the footer is in Unica One, at least 32 px, and a click on the header logo leads to `/`
- [x] `/viner`, `/viner?typ=rott`, `/konto`, `/konto/ordrar`, `/konto/recensioner`, `/favoriter`, `/varukorg`, `/kassa` and `/order/[uuid]` have their H1 in Unica One, at least 32 px, letter-spacing 0.02em
- [x] Body text, buttons and form fields on every page are in Atkinson Hyperlegible Next; DM Sans is no longer loaded
- [x] Product names (cards and `/viner/[slug]`) and the other headings are still in Instrument Serif
- [x] Edge case: the long H1 on `/viner/[slug]` (e.g. "Riesling Grand Cru Schlossberg") is in Instrument Serif, not Unica One
- [x] Edge case: å, ä and ö show correctly in all three fonts ("Rött", "Orderbekräftelse", "Gewurztraminer Macération", "Lägg i varukorg"), with no fallback font
- [x] Edge case: "Orderbekräftelse" fits on one 360 px wide screen without horizontal scroll

### Test
Add to `tests/home-page.test.ts` (Products, ticket 08; not `tests/home.test.ts`, which Alexandra owns): `/` contains a link to `/` with the text "Korka Upp", so the logo is still a link after the change. The fonts themselves can only be checked by hand (DevTools → Computed → font-family).

### Done when
- [x] Every criterion passes, checked by hand on mobile and desktop, and `npm test`, `npm run build` and `npm run lint` pass

Changed later in D5: Instrument Serif was removed, product names are in Atkinson Hyperlegible Next.

## D2: Our own bottle images
**Owner:** Products   **User stories:** –   **Blocked by:** D1

### What to build
The borrowed product photos are replaced by seven illustrations of our own, one per wine type, already in `public/bottles/<type>.webp` (rott, vitt, rose, mousserande, dessert, orange, alkoholfritt). A new component, `BottleImage`, picks the image from the wine's `type` and writes the wine's name on the label as real text in Unica One, centered. The label sits in different places in the images, so the component has a small table with the label's area per type, as a percentage of the image:

| Type | x | y |
|---|---|---|
| rott, vitt, rose | 36–64 % | 48–80 % |
| orange, alkoholfritt | 36–64 % | 59–84 % |
| mousserande | 35–64 % | 64–86 % |
| dessert (oval label, so a narrower area) | 40–60 % | 55–85 % |

The images are 4:5 and fill the whole image area (`object-cover`), so no edge shows. `BottleImage` is used in `ProductCard` (so also on `/`, `/viner` and `/favoriter`) and for the main image on `/viner/[slug]`; D4 also uses it for Veckans flaska. The database and `image_url` don't change. The image has an alt text with the wine's name and type; the name on the label is hidden from screen readers, so it isn't read twice. The heart stays clearly visible on the image, and `eager` on the first cards stays.

Good to know: the text size follows the image's width (a container query, `cqw`), so the name fits the label on both a small card and the big product image.

### Acceptance criteria
- [x] Every card on `/viner` shows the illustration for its type with the wine's name centered on the label, in Unica One
- [x] The main image on `/viner/[slug]` is the same illustration with the name on the label
- [x] The image fills the 4:5 area with no visible edge, on mobile and desktop
- [x] The image's alt text is the wine's name and type, e.g. "Breg, Orange"
- [x] The heart is clearly visible (3:1 against the image) and still works; the first cards on `/viner` still load at once
- [x] Edge case: a long name like "Riesling Grand Cru Schlossberg" or "Gewurztraminer Macération" breaks into two lines or gets smaller, stays inside the label and is never cut off
- [x] Edge case: an unknown wine type shows the red bottle

### Test
`/viner` contains the image for a known wine's type (`/bottles/rott.webp`, as `next/image` writes it in the URL) and the alt text "<name>, <type>". The fallback to the red bottle can't be tested through a page, because the database only allows the seven types; it is checked by hand by passing an unknown type to the component once.

### Done when
- [x] Every criterion passes, checked by hand on mobile and desktop, and `npm test`, `npm run build` and `npm run lint` pass

## D3: Consistent buttons and forms
**Owner:** Products   **User stories:** –   **Blocked by:** nothing

### What to build
All buttons, search fields, filters and form fields look like one family, with the same style as the search field in the hero on `/`: a white background, a small shadow (`shadow-sm`), no border, the same corner radius as the product cards (6 px) and the same inner padding. They only differ by role:
- **Fields** (the search fields in the header, the hero and on `/sok`, the filters, the sorting, the number of bottles, and the form fields): white, with the shadow and dark text.
- **Primary buttons** ("Lägg i varukorg" on the product page, "Visa viner", the arrow in the search fields, "Logga in", "Skapa konto", "Skicka omdöme", "Gå till betalning"): wine red with light text.
- **Secondary buttons** ("Sortera", "Lägg i varukorg" on the cards, the heart on the product page): white, with the shadow and dark text.

Controls on the same row are exactly as high (48 px) and line up at the bottom: the number of bottles, "Lägg i varukorg" and the heart on the product page, and the sorting and "Sortera" on `/viner`. The heart on the product page is a square. The drop-downs get `appearance-none` and their own small arrow, with as much space on its right as the text has on its left. Every control has clear states for hover, focus-visible and disabled. The collection cards "Stora röda. Små priser." and "Goda viner. Glödande kvällar." on `/` get the same 6 px corners.

On the product cards, the line with country · type · vintage and the producer line under the name have the same typeface and size, and the wine's name is smaller than before but still the clearest text on the card.

Done as shared classes in `globals.css` (`field`, `btn-primary`, `btn-secondary`), so each component only swaps its class list. No function, text, link, action or name changes. The logic from ticket 28 in `AddToCartButton` (the stock, the disabled state and the number of bottles up to the stock) stays exactly as it is. The heart on the product cards doesn't change.

### Files owned by others
- `AddToCartButton.tsx` (11), `CheckoutForm.tsx` (13): Orders
- `LoginForm.tsx` (02), `RegisterForm.tsx` (16): Users
- `globals.css`, the search field in `Header.tsx`: Everyone (01)

### Acceptance criteria
- [x] The fields and buttons above are white with a small shadow (primary buttons wine red), with no border and the same corner radius as the product cards (6 px), and so are the collection cards on `/`
- [x] Primary buttons are wine red with light text (at least 4.5:1)
- [x] The number of bottles, "Lägg i varukorg" and the heart on the product page are 48 px high and line up at the bottom, and so are the sorting and "Sortera" on `/viner`
- [x] Each drop-down has its own arrow, with as much space on its right as the text has on its left
- [x] On the product cards, the country · type · vintage line and the producer line have the same typeface and size, and the wine's name is smaller (20 px) but still the clearest text on the card; long names like "Bourgogne Pinot Noir" and "10 Year Old Tawny" look good on desktop and at 360 px
- [x] Hover changes the colour visibly; Tab shows a clear focus ring on every button, field and drop-down
- [x] A sold-out wine's "Lägg i varukorg" looks clearly disabled, with a not-allowed cursor; before the cart has loaded, the buttons look as usual and only show a not-allowed cursor; "Gå till betalning" looks disabled while the order is sent
- [x] Every button and form does the same thing as before: filtering, sorting, searching, buying, reviewing, ordering, logging in and creating an account
- [x] Edge case: on a 360 px screen the sort row, the filter panel and the checkout form have no overlap and no horizontal scroll

### Test
No new test: this is a style-only change, and a test of class names would prove nothing. The existing tests for filters, the cart, checkout, login and reviews must still pass; that shows the behaviour is unchanged.

### Done when
- [x] Every criterion passes, checked by hand on mobile and desktop, and `npm test`, `npm run build` and `npm run lint` pass


## D4: A home page that feels less like a catalogue (optional)
**Owner:** Products   **User stories:** P4   **Blocked by:** D2

### What to build
The home page gets three changes, all in the home page only. The hero gets "Veckans flaska": a wine from the database, chosen by its slug in the code, shown with `BottleImage`, its name, price and a link to the wine. The hero's search field and "Utforska alla viner" stay. Under the hero come four ways in by occasion that link to existing filters: "Till fredagsmyset" (`/viner?q=tapas`), "Till grillen" (`/viner?q=grill`), "Något att fira med" (`/viner?typ=mousserande`) and "Under 100 kr" (`/viner?pris=0-100`). The two collection cards get a clearer wine-red section around them. Everything else on the page stays as in ticket 08.

### Acceptance criteria
- [ ] `/` shows "Veckans flaska" in the hero with the bottle image, name and price, and a click leads to `/viner/[slug]`
- [ ] The four occasions link to `/viner?q=tapas`, `/viner?q=grill`, `/viner?typ=mousserande` and `/viner?pris=0-100`, and each gives at least one wine
- [ ] The collections sit in a wine-red section with light text (at least 4.5:1), and the cards still link to `/viner?typ=rott&pris=100-150` and `/viner?q=grill`
- [ ] The criteria from P4 still pass (search for "rioja", the seven type circles, the four newest wines)
- [ ] Edge case: if the wine of the week's slug isn't in the database, the hero is shown without Veckans flaska and the page still responds `200`

### Test
Add to `tests/home-page.test.ts`: `/` contains "Veckans flaska" and the four occasion links. The existing P4 test stays.

### Done when
- [ ] Every criterion passes, checked by hand on mobile and desktop, and `npm test`, `npm run build` and `npm run lint` pass

Not built.

## D5: Two typefaces
**Owner:** Products   **User stories:** –   **Blocked by:** D1

### What to build
Instrument Serif clashes with Unica One and Atkinson Hyperlegible Next, so the shop goes down to two typefaces. **Unica One** (letter-spacing 0.02em) is used for the hero "Gott vin. Fina ögonblick." and the short headings: "Vad är du sugen på?", "Nytt i sortimentet", "En god historia i varje flaska.", the collection cards' headings "Stora röda. Små priser." and "Goda viner. Glödande kvällar.", "Omdömen", "Filtrera", "Sammanfattning", "Dina uppgifter", "Leverans", "Betalning", "Din beställning" and "Leveransadress". **Atkinson Hyperlegible Next in semibold** is used for product names (cards, the H1 on `/viner/[slug]`, the cart, checkout, the order confirmation and favorites) and the longer headings and messages: "Logga in på Korka Upp", "Bli en del av Korka Upp", "Vinet hittades inte", the customer's name on `/konto`, the age question and the empty states. Quotes and italic text are plain Atkinson, not italic. Instrument Serif is removed from the root layout and `--font-serif` from `globals.css`, so the font isn't loaded at all. Sizes and layout don't change. No new headings are added.

### Files owned by others
- `app/layout.tsx`, `app/globals.css`: Everyone (01)
- `app/logga-in/page.tsx` (02), `app/konto/page.tsx` (05), `app/registrera/page.tsx` (16), `app/favoriter/page.tsx` and `FavoriteRow.tsx` (18): Users
- `CartContents.tsx` (11), `AgeQuestion.tsx` (12), `CheckoutForm.tsx` (13), `app/order/[uuid]/page.tsx` (14), `app/konto/ordrar/page.tsx` (15): Orders

### Acceptance criteria
- [x] The hero on `/` and the headings "Vad är du sugen på?", "Nytt i sortimentet", "En god historia i varje flaska." and the two collection cards' headings are in Unica One
- [x] "Omdömen" on `/viner/[slug]`, "Filtrera" on `/viner`, "Sammanfattning" on `/varukorg`, the section headings on `/kassa` and on `/order/[uuid]` are in Unica One
- [x] Product names on `/viner`, `/viner/[slug]`, `/varukorg`, `/kassa`, `/order/[uuid]` and `/favoriter`, and "Logga in på Korka Upp" on `/logga-in`, are in Atkinson Hyperlegible Next, semibold
- [x] No text on the site is in Instrument Serif or in italics, and Instrument Serif isn't loaded (DevTools → Network → Font)
- [x] Edge case: å, ä and ö show correctly in the Unica One headings ("Vad är du sugen på?", "Nytt i sortimentet"), with no fallback font
- [x] Edge case: on a 360 px screen the hero and "En god historia i varje flaska." have no horizontal scroll

### Test
Add to `tests/home-page.test.ts`: `/` and a wine's page `/viner/[slug]` respond `200` and their HTML no longer contains the class `font-serif`. The fonts themselves can only be checked by hand (DevTools → Computed → font-family).

### Done when
- [x] Every criterion passes, checked by hand on mobile and desktop, and `npm test`, `npm run build` and `npm run lint` pass

Changed later in fix-font-fallback: the headings on /logga-in and /registrera are in Unica One.

## D6: Warm paper background
**Owner:** Products   **User stories:** –   **Blocked by:** D2

### What to build
The page's background gets warmer and a little grainy, like the paper look of the bottle illustrations. The cream colour changes from `#fcfbf8` to `#f5ede1`, and the body gets `public/paper-grain.webp` as a repeated background image (`background-repeat: repeat`) on top of the colour. It is done by changing the colour variables in `globals.css`, so everything that uses them follows: the header (it has no background of its own), the age question and the quantity menu (`bg-cream`) and the light text on wine red and in the footer (`text-cream`). Line (`#e3ded6` → `#e0d4c1`) gets warmer, so the borders match the paper. Sand becomes a see-through dark tone on top of the same paper: `--color-sand: rgb(42 41 38 / 0.05)`, which is ink at 5 % opacity. The paper and its specks show through, so the boxes get a little darker without getting more yellow. Every sand surface gets the tone: the hero, the type circles, "En god historia i varje flaska.", the summaries on `/varukorg`, `/kassa` and `/order/[uuid]`, the demo note on `/kassa`, the info on `/logga-in` and `/registrera`, the empty states on `/favoriter`, `/konto/ordrar` and `/konto/recensioner`, and the filter chips on `/viner`. The tone sets the boxes apart, so they have no border; only the type circles and the filter chips keep a thin border in line. The image areas behind the bottles lose their background, so the paper shows behind the bottle: the product cards, the main image on `/viner/[slug]`, and the small images in the cart and in favorites. The cart and favorites show our own bottle illustrations (`BottleImage`) in place of the borrowed photos, without the name on the label: a new optional prop leaves the label empty, because the thumbnails are too small and the name is already next to them. The thumbnails are 4:5 like the images. For the cart to know each wine's type, `GET /api/products` also returns `type`. The form fields and search fields stay white, and the collection cards keep their own colours.

The product cards get a frame of their own, because the bottle images no longer have a background: a surface `--color-card: #fbf7f0` (a new colour variable in `globals.css`), a 1 px border in line, a corner radius of 6 px, and some inner margin around the text, the price and the buttons. On hover the border turns wine red; only the colour changes, so nothing moves. The card's two links (the image and the name) get a clear wine-red focus-visible ring. The price row sits at the bottom of the card, so the prices line up in a row. `ProductCard` is a shared touchpoint (PRD: built by Products, used by Users and Orders, who put the heart and "Lägg i varukorg" on it), so the change shows on `/`, `/viner` and `/favoriter`; the heart and the button stay where they are and work as before.

### Files owned by others
- `app/globals.css`: Everyone (01)
- `components/ProductCard.tsx`: Products, but a shared touchpoint used by Users (`FavoriteButton`, 17) and Orders (`AddToCartButton`, 11)
- `components/FavoriteRow.tsx` (18), `app/favoriter/page.tsx` (18), `app/logga-in/page.tsx` (02), `app/registrera/page.tsx` (16): Users
- `app/kassa/page.tsx` and `components/CheckoutForm.tsx` (13), `app/order/[uuid]/page.tsx` (14), `app/konto/ordrar/page.tsx` (15): Orders
- `components/CartContents.tsx` (11) and `app/api/products/route.ts` (11, `type` added to the select), `tests/cart.test.ts` (11, the O1 test expects `type` too): Orders

### Acceptance criteria
- [x] Every page has the warm, grainy paper background `#f5ede1`, also behind the header, and the texture repeats with no visible seams
- [x] The paper shows behind the bottle on the cards on `/viner`, on `/viner/[slug]`, in `/varukorg` and in `/favoriter`
- [x] `/varukorg` and `/favoriter` show the bottle illustration for each wine's type, with an empty label, and the name next to it
- [x] `GET /api/products?ids=…` responds `200` with each wine's `type`
- [x] The hero and "En god historia i varje flaska." on `/`, the summary on `/varukorg` and `/kassa`, the info on `/logga-in` and the empty state on `/konto/recensioner` are a little darker than the page, with the paper's specks showing through, not yellower, and with no border
- [x] The type circles on `/` and the filter chips on `/viner?typ=rott` have the dark tone and a thin warm border
- [x] Text has at least 4.5:1 against the background: ink 12.5:1, muted 6.1:1 and wine 9.7:1 on the paper; on the sand tone ink 11.4:1 and muted 5.6:1 (4.7:1 on the darkest specks)
- [x] Every card on `/`, `/viner` and `/favoriter` has a light surface, a thin border and rounded corners (6 px), with the text and price inside the frame
- [x] Hovering a card turns its border wine red, and nothing moves
- [x] Tab shows a clear wine-red ring on the card's image link and name link; the heart and "Lägg i varukorg" still work
- [x] Text on the card has at least 4.5:1: ink 13.6:1, muted 6.6:1, wine 10.6:1
- [x] The form fields and search fields are still white, and the collection cards keep their colours
- [x] Edge case: if the texture doesn't load, the page still has the colour `#f5ede1`

### Test
Add to `tests/home-page.test.ts`: `/paper-grain.webp` responds `200` with the type `image/webp`, and `GET /api/products?ids=<id>` returns the wine's `type`. The look itself is checked by hand.

### Done when
- [x] Every criterion passes, checked by hand on mobile and desktop, and `npm test`, `npm run build` and `npm run lint` pass

Changed later: the paper got a 60 % white veil to feel lighter, and the cards became white. Sand became lighter than the paper (white at 70 %), and the type circles got a small shadow. The hero and "En god historia i varje flaska." have no sand of their own and lie straight on the paper.

## D7: Hero with an illustration
**Owner:** Products   **User stories:** P4   **Blocked by:** D6

### What to build
The hero on `/` gets a drawn still life, `public/hero-still-life.webp` (two wine glasses, a bottle, grapes and olives), to the right of the text, as a guideline from the group's prototype, not an exact copy. Everything already in the hero stays as it is: the label "Smakfullt utvalt. Personligt upptäckt.", the H1 "Gott vin. Fina ögonblick." in Unica One at the same size, the text, the search form (GET to `/viner`) and the link "Utforska alla viner", with the same colours, typefaces and sand tone. From `lg` the text and the image are two columns, centred vertically; the text column is a little wider (`1.1fr` against `1fr`), so "Fina ögonblick." stays on one line at 1024 px. From `lg` the image is wider than its column (135 %) and grows to the right, past the content's edge towards the window's edge, so it "flows out of the picture"; where it reaches the window's edge it is cut off there. The hero has `overflow-x-clip`, so there is never a horizontal scroll. The text column doesn't change. Below `lg` the text comes first and the image sits under it in full width. The image has a transparent background, so the paper and the sand tone show through with no mask, box or edge of its own. It is shown with `next/image`, preloaded because it is above the fold (`preload`, which replaces the deprecated `priority` in Next.js 16), with `sizes` matching its column. It is decorative, so it has `alt=""` and a screen reader skips it.

### Acceptance criteria
- [x] On `/` at 1024 px and wider, the text is on the left and the still life on the right, centred vertically, and "Fina ögonblick." is on one line
- [x] At 1280, 1440 and 1920 px the image is larger than its column and grows to the right; at 1280 and 1440 px it is cut off at the window's edge, it never overlaps the text or the search field, and there is no horizontal scroll
- [x] On a 360 px screen the text comes first and the image under it in full width, with no horizontal scroll
- [x] There is no box, border or other edge around the image; the paper and the sand tone show through
- [x] The label, the H1, the text, the search form and "Utforska alla viner" look as before; a search for "rioja" leads to `/viner?q=rioja`
- [x] The image has `alt=""`, so a screen reader skips it (DevTools → Elements)
- [x] Edge case: if the image doesn't load, the hero's text and search still work

### Test
Add to `tests/home-page.test.ts`: `/` responds `200`, its HTML contains `hero-still-life.webp`, and the H1 "Gott vin." and the search form (`action="/viner"`, `name="q"`) are still there. The layout is checked by hand.

### Done when
- [x] Every criterion passes, checked by hand on mobile and desktop, and `npm test`, `npm run build` and `npm run lint` pass

Changed later: the label, 'Utforska alla viner' and the heading 'Vad är du sugen på?' were removed from the home page, and 'Hitta din nästa favorit' from /viner and /sok, to make the pages calmer.

Changed later: the still life was redrawn in the same style as the other illustrations.

Changed later: the still life was replaced by a miniature scene with tiny people around a glass of orange wine, in the same style as the bottle illustrations. From `lg` the image is 116 % of its column instead of 135 %, so the hero stays as high as before and the whole scene is inside the window at 1280 px.

Changed later: the selling points "Handplockat av vinälskare" and "Små producenter, stora smaker" are speech bubbles on the hero image from `lg`, instead of a strip with a line under the hero. They are real text in one list, placed in % on top of the image, with a small tip towards the man pouring wine on the ladder and the person cutting the bread, without covering the tiny people or the glass. They fade in and grow from 90 % to 100 % from their tip, the second 0.6 s after the first, once, and with `prefers-reduced-motion` they are shown at once. Below `lg` the same list is a row under the image.

Changed later: from `lg`, while the pointer is over the hero image, the speech bubbles sway gently a few pixels up and down, at different paces so they look like a conversation, and glide back and stand still when the pointer leaves. Pure CSS; nothing else in the layout moves, and with `prefers-reduced-motion` nothing moves at all.

Changed later: the hero image is mirrored (the file itself, same size), so the glass and the man on the ladder are on the right and the bread and the cheese on the left. The speech bubbles moved with it: "Handplockat av vinälskare" is right of the man on the ladder with its tip to the left, and "Små producenter, stora smaker" is above the person cutting the bread with its tip down.

Changed later: the speech bubbles look drawn, as part of the illustration, so they don't look like fields you can click: no shadow, a thin anthracite outline like the image's ink lines, also around the tip with no seam, large rounded corners (`rounded-2xl`), a cream fill (#fffdf9) and the text in Atkinson medium, 12 px (about 14:1 contrast).
