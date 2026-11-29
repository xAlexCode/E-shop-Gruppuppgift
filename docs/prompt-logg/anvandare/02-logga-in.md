# 02: Logga in och ut

**Ägare:** Användare/Alexandra   **Gren:** `02-logga-in`   **Datum:** 2026-11-29

## Prompter
1. "hej har du information till att vi kan börja med ticket 02?"
   - Svar/resultat: AI:n läste ticketen, PRD:n, ER-diagrammet, headern, mockupen och Next 16-dokumentationen och gjorde en plan. Den väntade på vårt OK och ställde tre frågor: om vi fick installera Supabase-paket, var "Logga ut"-knappen skulle ligga och om testkontot fanns.
2. "1. ja du kan installera supabase. 2. eftersom jag ska göra 05 ticketen så kan vi göra på den planen. 3. vi har test_user i .env men vad menar du med en rad i profile?"
   - Svar/resultat: AI:n förklarade att namnet ligger i vår egen tabell `profiles` och inte i Supabase Auth, och gav en SQL-rad för att lägga in testkontots namn. Sedan installerade den `@supabase/supabase-js` och `@supabase/ssr` och byggde ticketen.
3. "La in korrekt URL till data API då det inte funkade, kör igen"
   - Svar/resultat: AI:n startade om servern. URL:en fungerade nu, men inloggningen nekades med "Invalid login credentials".
4. "Fixat annan person testa igen"
   - Svar/resultat: Alla tester gick igenom. AI:n bröt koden med flit och upptäckte att utloggningstestet var för svagt, så den skärpte det.
5. "Jag hade velat att vi ändrar färgen på texten vid inlogginig då den just nu är vit liksom bakgrunden."
   - Svar/resultat: Fälten fick den mörka textfärgen `text-ink` från grafiska profilen.

## Vad vi byggde
- Sidan `/logga-in` enligt mockupen: skolprojekt-rutan, E-post, Lösenord, knappen "Logga in" och länken "Ny här? Skapa ett konto"
- `POST /api/auth/login`: svarar `200` och sparar inloggningen i en cookie, eller `401` vid fel mejl eller lösenord. Sidan visar då "Fel mejl eller lösenord"
- `POST /api/auth/logout`: svarar `200` och loggar ut
- Headern visar "Mitt konto" för en inloggad kund och "Logga in" annars
- Touchpointen `getUser()` i `lib/auth.ts`, som P och O använder: den returnerar `{ id, email, name }` eller `null`
- `proxy.ts`, som förnyar inloggningen när den har gått ut (efter ungefär en timme)
- Knappen `LogoutButton`, som är färdig att läggas på `/konto` i ticket 05
- Fyra integrationstester i `tests/auth.test.ts`

## Problem och hur vi löste dem
- Testkontots namn fanns inte i `profiles`, eftersom kontot skapades för hand i Supabase → Vi la in en rad i `profiles` med SQL.
- Inloggningen svarade `401` med rätt uppgifter. Supabase sa "Invalid path specified in request URL" → `NEXT_PUBLIC_SUPABASE_URL` i `.env` hade något efter `.co`. Vi tog bort det och startade om servern.
- Sedan svarade Supabase "Invalid login credentials" → Mejl och lösenord i `.env` stämde inte med användaren i Supabase. Vi bytte till en annan testperson.
- `npm run build` misslyckades, eftersom projektet har Cache Components på och headern nu läser cookies → Kontolänken flyttades till en egen liten komponent (`AccountLink`) inuti `<Suspense>`, så att resten av headern fortfarande är statisk.
- Testet hittade "Mitt konto" i footern också → Testet letar nu efter headerns egen text.
- Utloggningstestet gick igenom fast utloggningen var trasig → Testet skickar nu med den gamla cookien efter utloggningen och kräver ändå "Logga in".
- Texten i inloggningsfälten var vit på vit bakgrund → Fälten fick `text-ink`.

## Egna beslut
- Vi installerade `@supabase/supabase-js` och `@supabase/ssr`, Supabases officiella sätt att sköta inloggning med cookies i Next.js.
- "Logga ut"-knappen läggs på `/konto` i ticket 05, som jag också gör, i stället för tillfälligt i headern.
- Utloggningen gäller bara den här webbläsaren (`scope: "local"`). Annars loggas testkontot ut överallt, och P:s och O:s tester, som använder samma konto, kan gå sönder.
- `/konto` och `/registrera` ger 404 tills ticket 05 och 16 är klara.

## Kontroll
- [x] `npm test` går igenom (5 av 5)
- [x] `npm run build` går igenom
- [x] `npm run lint` går igenom
- [x] Kontrollerat för hand i webbläsaren: <vad vi klickade på>
- [x] Testet sett misslyckas en gång: utloggningen fick låta bli att avsluta sessionen, och utloggningstestet blev rött. Inloggningen fick svara `200` även vid fel lösenord, och testet "401 med fel lösenord" blev rött.
