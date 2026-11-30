# 02: Log in and out

**Owner:** Users/Alexandra   **Branch:** `02-logga-in`   **Date:** 2026-11-29

## Prompts
1. "hej har du information till att vi kan börja med ticket 02?" (hi, do you have the information so we can start ticket 02?)
   - Answer/result: The AI read the ticket, the PRD, the ER diagram, the header, the mockup and the Next 16 docs and made a plan. It waited for our OK and asked three questions: whether we could install Supabase packages, where the "Logga ut" button should go, and whether the test account existed.
2. "1. ja du kan installera supabase. 2. eftersom jag ska göra 05 ticketen så kan vi göra på den planen. 3. vi har test_user i .env men vad menar du med en rad i profile?" (1. yes, you can install Supabase. 2. since I'm doing ticket 05, we can go with that plan. 3. we have test_user in .env, but what do you mean by a row in profile?)
   - Answer/result: The AI explained that the name is in our own table `profiles` and not in Supabase Auth, and gave an SQL line to add the test account's name. Then it installed `@supabase/supabase-js` and `@supabase/ssr` and built the ticket.
3. "La in korrekt URL till data API då det inte funkade, kör igen" (Added the correct URL for the data API since it didn't work, run again)
   - Answer/result: The AI restarted the server. The URL worked now, but the login was refused with "Invalid login credentials".
4. "Fixat annan person testa igen" (Fixed, another person, test again)
   - Answer/result: All tests passed. The AI broke the code on purpose and found that the logout test was too weak, so it made it stricter.
5. "Jag hade velat att vi ändrar färgen på texten vid inlogginig då den just nu är vit liksom bakgrunden." (I'd like us to change the colour of the text at login, since right now it's white like the background.)
   - Answer/result: The fields got the dark text colour `text-ink` from the graphic profile.

## What we built
- The page `/logga-in` as in the mockup: the school project box, E-post, Lösenord, the button "Logga in" and the link "Ny här? Skapa ett konto"
- `POST /api/auth/login`: responds `200` and saves the login in a cookie, or `401` for a wrong email or password. The page then shows "Fel mejl eller lösenord"
- `POST /api/auth/logout`: responds `200` and logs out
- The header shows "Mitt konto" for a logged-in customer and "Logga in" otherwise
- The touchpoint `getUser()` in `lib/auth.ts`, which P and O use: it returns `{ id, email, name }` or `null`
- `proxy.ts`, which refreshes the login when it has expired (after about an hour)
- The button `LogoutButton`, ready to be put on `/konto` in ticket 05
- Four integration tests in `tests/auth.test.ts`

## Problems and how we solved them
- The test account's name wasn't in `profiles`, since the account was created by hand in Supabase → We added a row to `profiles` with SQL.
- The login responded `401` with the right details. Supabase said "Invalid path specified in request URL" → `NEXT_PUBLIC_SUPABASE_URL` in `.env` had something after `.co`. We removed it and restarted the server.
- Then Supabase said "Invalid login credentials" → The email and password in `.env` didn't match the user in Supabase. We switched to another test person.
- `npm run build` failed, since the project has Cache Components on and the header now reads cookies → The account link was moved to its own small component (`AccountLink`) inside `<Suspense>`, so that the rest of the header is still static.
- The test found "Mitt konto" in the footer too → The test now looks for the header's own text.
- The logout test passed even though logout was broken → The test now sends the old cookie after logging out and still requires "Logga in".
- The text in the login fields was white on a white background → The fields got `text-ink`.

## Our own decisions
- We installed `@supabase/supabase-js` and `@supabase/ssr`, Supabase's official way to handle login with cookies in Next.js.
- The "Logga ut" button goes on `/konto` in ticket 05, which I'm also doing, instead of temporarily in the header.
- Logging out only applies to this browser (`scope: "local"`). Otherwise the test account is logged out everywhere, and P's and O's tests, which use the same account, can break.
- `/konto` and `/registrera` give 404 until tickets 05 and 16 are done.

## Check
- [x] `npm test` passes (5 of 5)
- [x] `npm run build` passes
- [x] `npm run lint` passes
- [x] Checked by hand in the browser: <what we clicked>
- [x] Test seen failing once: logout was made to skip ending the session, and the logout test went red. Login was made to respond `200` even with the wrong password, and the test "401 with the wrong password" went red.
