# 03: Has purchased

**Ansvarig:** Orders/Amanda
**Branch:** `03-has-purchased`
**Datum:** 2026-11-30

## Prompts

1. "Jag ansvarar för Orders (O) och ska börja med ticket 03.

   Läs AGENTS.md, PRD, ER-diagrammet och ticket 03. Undersök den befintliga kodstrukturen, databasstrukturen och testupplägget.

   Föreslå en enkel plan för hur vi ska implementera hasPurchased(userId, productId) och tillhörande tester enligt ticketens acceptance criteria.

   Förklara vilka filer som behöver skapas eller ändras och varför.

   Följ projektets befintliga kodstruktur och instruktionerna i AGENTS.md. Läs inte .env, kör inte setup.sql och ändra inte databasschemat eller butikens befintliga data.

   Skriv ingen kod ännu. Vänta på mitt godkännande av planen."
   - Svar/resultat: AI föreslog att skapa `lib/orders.ts` och `tests/orders.test.ts` med en parametriserad SQL-fråga och tre integrationstester med separat testdata.

2. "Jag godkänner planen. Implementera ticket 03 enligt planen och följ instruktionerna i AGENTS.md. Ändra inga andra filer än de som behövs för denna ticket.

   Förklara sedan koden och redovisa resultatet av testerna, build och lint."
   - Svar/resultat: AI implementerade funktionen och de tre integrationstesterna i de två överenskomna filerna. Samtliga tre tester för ticket 03 gick igenom.

## Vad vi byggde

- Funktionen `hasPurchased(userId, productId)` i `lib/orders.ts`, som returnerar `true` eller `false` beroende på om kunden har köpt vinet.
- Funktionen använder `SELECT EXISTS` och kopplar samman tabellerna `orders` och `order_items`.
- Gästordrar med samma mejladress räknas inte.
- Tre integrationstester i `tests/orders.test.ts` som täcker samtliga acceptance criteria.
- Funktionen kan användas av Products i ticket 09.

## Problem och hur vi löste dem

- När hela testsviten kördes fick fem tester fel eftersom `/viner` och `/logga-in` returnerade 404. Problemet berodde troligtvis på Next.js cache efter översättningen och ändringen av routes. Jag stoppade dev-servern, körde `rm -rf .next` och startade om med `npm run dev`. Därefter fungerade båda sidorna och samtliga tester gick igenom.
- Codex kunde inte slutföra build på grund av begränsningar i sin körmiljö kopplade till Google Fonts och Turbopack. Jag körde istället `npm run build` lokalt, vilket fungerade.
- Inga ytterligare kodändringar behövdes för att lösa problemen.

## Egna beslut

- Godkände användningen av `SELECT EXISTS` eftersom funktionen endast behöver returnera ett boolean-värde.
- Höll implementationen till två nya filer för att inte påverka befintlig funktionalitet.
- Godkände direkta integrationstester mot databasen istället för att skapa en onödig API-route.
- Godkände att testdatan får unika namn och att endast den data som testerna själva skapar raderas efteråt.

## Kontroll

- [x] Samtliga tester för ticket 03 går igenom (3 av 3).
- [x] Hela testsviten går igenom (12 av 12).
- [x] `npm run build` går igenom.
- [x] `npm run lint` går igenom.
- [x] TypeScript-kontrollen går igenom.
- [x] Samtliga tre egna tester har verifierats kunna misslyckas genom avsiktliga fel i implementationen. Koden återställdes och testerna gick därefter igenom.
- [x] Funktionen verifierades genom integrationstesterna. Ticket 03 har inget eget användargränssnitt, så kontroll i webbläsaren av möjligheten att lämna recensioner återstår till ticket 09.
