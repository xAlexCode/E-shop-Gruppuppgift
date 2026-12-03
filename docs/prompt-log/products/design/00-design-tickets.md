# Design tickets

**Owner:** Lottie/Products   **Branch:** `design-tickets`   **Date:** 2026-12-02

Optional extra work beyond the assignment. Only docs and images changed. Merged in PR #34.

## Prompts
1. Lottie asked Claude, in the chat, to write design tickets from a Figma prototype, so that the shop would feel less like Systembolaget and more like a personal wine shop.
   - Answer/result: Four tickets in `docs/tickets/design.md`, then numbered 19–22, now D1–D4: "New typography", "Our own bottle images", "Consistent buttons and forms" and "A home page that feels less like a catalogue (optional)". The file starts with rules for every ticket: structure, links, product data, filter behaviour and business logic don't change, WCAG AA, checked on mobile (360 px) and desktop, and the owner of a file is asked before it changes.

## What we built
- `docs/tickets/design.md` with D1–D4 (commit "Add design tickets 19–22 and bottle illustrations").
- Seven bottle illustrations, one per wine type, made with Gemini, in `public/bottles/` as JPEG.
- D2 was then updated to say the images are WebP (commit "Ticket 20: Bottle images are WebP in the design tickets"). The images themselves were replaced with transparent WebP files while building D2 (commits "Ticket 20: Use transparent WebP bottle images" and "Remove the old JPEG bottle images").

## Problems and how we solved them
- No problems are recorded in the commits.

## Our own decisions
- Kept the heading "Nytt i sortimentet" instead of the suggested "Nyss inkorkat", since it says clearly what the section shows.
- The design work was optional, done by Products after stage 1. D5 and D6 were added later, in their own branches (commits "Ticket 23: two typefaces, Instrument Serif removed" and "Ticket 24: warm paper background"). D3 and D4 were not built.

## Check
- [x] `npm test`: Not applicable, only docs changed
- [x] `npm run build`: Not applicable, only docs changed
- [x] `npm run lint`: Not applicable, only docs changed
- [x] Checked by hand in the browser: Not applicable, only docs changed
- [x] Test seen failing once: Not applicable, only docs changed
