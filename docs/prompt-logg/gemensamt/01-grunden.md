# 01: The foundation

**Owner:** Everyone/Alexandra   **Branch:** `01-grunden`   **Date:** 2026-11-27

## Background
Lottie started setting up the project on her computer with Claude, but her computer had problems, so we decided that Alexandra would redo the project with Claude on her computer. Alexandra created a project in Supabase and started ticket 01.

## Prompts
1. "Okej då kan vi börja med ticket 01" (OK, then we can start with ticket 01)
   - Answer/result: The AI made a plan for the ticket and waited for our OK before writing code.
2. "ta bort puns table" (remove the puns table)
   - Answer/result: An old table `puns` (without RLS) was removed, so that only our seven tables remain.
3. "Vi tänkte ha random hemsidor och länka till dessa då det är ett skolprojekt" (We thought we'd use random websites and link to them, since it's a school project)
   - Answer/result: `next.config.ts` now allows images from every https site (`hostname: "**"`).
4. "Bekräftade att jag uppdaterat setup … med nya bildadresser och även lagt in dem i supabase" (Confirmed that I've updated setup … with new image addresses and also added them in Supabase)
   - Answer/result: The AI checked that the file and the database have the same 40 addresses, removed a `$0` from a link and found an image that responded 403. We replaced that image.

## What we built
- Seven tables in Supabase as in `docs/ER.md`, with RLS on and no policies
- Test data: 20 producers and 40 wines of all seven types, where 6 wines have no vintage
- `lib/db.ts`, which connects the server to the database
- `.env.example` with every environment variable without values
- Vitest with a test that fetches `/` and checks status 200, "Korka Upp" and the type menu
- The layout: top banner, header with logo, search field, type menu, Favoriter, Logga in, cart icon and footer
- A temporary home page (the real one is built in ticket 08)

## What went well
We put in a lot of information from the start, but it wasn't specific enough. So we got a great many grill-me questions (around 40), and we asked follow-up questions on many of them. That made the requirements clearer before any code was written.

## Problems and how we solved them
- `npm run dev` overwrote our `AGENTS.md` → The group's rules were moved outside the Next.js block (`<!-- BEGIN/END:nextjs-agent-rules -->`), so that they aren't overwritten again.
- A table `puns` was left in the database without RLS → We removed it.
- An image link ended in `$0` → `$0` was removed.
- An image from raschvin.com responded 403 → We switched to another image.
- Claude misunderstood how the product images should be handled, because we weren't clear that we wanted to use URLs. We had to discuss it with Claude for a while to set it right, and now we can use any image URL.

## Our own decisions
- The images are linked from different sites on the web instead of being stored in the project. It isn't ideal, since the image addresses have to be entered by hand afterwards and links can stop working. Since we're not building an admin panel for now, that's how it is for this project.

## Check
- [x] `npm test` passes
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: <what we clicked>
- [x] Test seen failing once: the home page was made to throw an error, and the test answered "expected 500 to be 200"
