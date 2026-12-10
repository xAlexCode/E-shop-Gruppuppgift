# Korka Upp

Korka Upp is a Swedish online wine shop, built as a group project. Customers find a wine among about 40 wines with filters, search and a taste profile, put it in the cart and pay by card, with or without an account. With an account they save favorites, see their orders and review wines they have bought.

The shop itself is in Swedish; the code and the docs are in English.

**Live:** https://e-shop-gruppuppgift.vercel.app
**Figma:** https://www.figma.com/make/gJNDUNHDWkZotQ7VnGCNjj/Wine-Shop-Experience?t=6tsCqQtoJIiW7EfO-1

## The project

- **Stack:** Next.js 16 (App Router, TypeScript, Tailwind CSS), Supabase (Postgres and Auth), Vitest
- **Services (stage 2):** Stripe for payment (test mode only), Algolia for search, Resend for the order confirmation email. The database always holds the right price and stock; Algolia is only a copy for searching, and neither Algolia nor Resend is needed to buy a wine
- **Roles:** the group split the work into three roles: Products (P), Orders (O) and Users (A)

| Role | Who | What |
|---|---|---|
| Products (P) | Lottie Jonsson | the wines, filters, product page, reviews, stock, Algolia search |
| Orders (O) | Amanda Andersson | cart, checkout, Stripe payment and webhook, order confirmation and history |
| Users (A) | Alexandra Henriksson| login, accounts, profile, favorites, confirmation email, README and Vercel |

- **Docs:** what we build and why is in [`docs/PRD.md`](docs/PRD.md), the tables in [`docs/ER.md`](docs/ER.md), the tickets in [`docs/tickets/`](docs/tickets/), the design in [`docs/design/`](docs/design/), and a log of our prompts per ticket in [`docs/prompt-log/`](docs/prompt-log/)

## Get started locally

1. `npm install`
2. Copy `.env.example` to `.env` and fill in your own values. The sections below only say where to find each key; the values are never written in the repository and `.env` is never committed
3. In Supabase → SQL Editor, run `db/setup.sql`. It creates the tables and the test data and drops any data that is already there. A database from stage 1 runs `db/stage-2.sql` instead, which keeps the data
4. `npm run sync:search` to fill Algolia with the wines
5. `npm run dev` and open http://localhost:3000

Every key is server only, except the two `NEXT_PUBLIC_SUPABASE_…` keys.

### Supabase

- `DATABASE_URL`: Connect → Transaction pooler (port 6543)
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Project Settings → API Keys
- `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`: a customer account for the tests, made in Authentication → Users → Add user, with *Auto Confirm User*

### Stripe

- Create an account and stay in **test mode**
- `STRIPE_SECRET_KEY`: Developers → API keys (starts with `sk_test_`)
- `STRIPE_WEBHOOK_SECRET`: locally, install the Stripe CLI and run

  ```bash
  stripe listen --forward-to localhost:3000/api/webhooks/stripe
  ```

  It prints a webhook secret: put it in `.env` and keep `stripe listen` running while you buy. Without it, an order stays "Väntar på betalning". This secret only works locally: Vercel has a different one (see Deploy on Vercel)
- `SITE_URL`: `http://localhost:3000` locally. Stripe sends the customer back to this address after paying
- Pay with the test card `4242 4242 4242 4242`, any future date and any CVC

### Algolia

- Create an account and an index
- `ALGOLIA_APP_ID`, `ALGOLIA_WRITE_KEY` (the Write API Key, not the Admin API Key) and `ALGOLIA_INDEX_NAME`: Settings → API Keys
- `npm run sync:search` sends every wine with its stock to Algolia. It is safe to run again: run it if a stock update after a purchase failed and `/sok` shows an old stock
- `ADMIN_EMAIL`: the account that may do the same sync on the live site, logged in, with `POST /api/admin/sync-search`. There is no admin page

### Resend

- Create an account. `RESEND_API_KEY`: API Keys
- Without our own domain, Resend only sends to the email address of the Resend account. To get a real email, buy as a customer with that address. The tests send to `delivered@resend.dev`, so no real person gets an email

## Tests, build and lint

The integration tests run against the dev server and use the same database as the app; they only touch rows named `test-…` that they create and remove themselves.

```bash
npm run dev     # in one terminal
npm test        # in another
npm run lint
```

`npm run build` and `npm run dev` share the `.next` folder, so stop the dev server before you build, and start it again with `rm -rf .next && npm run dev`.

## Deploy on Vercel

1. Import the repository in Vercel
2. Settings → Environment Variables: add every key from `.env.example` except `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`. `SITE_URL` is the Vercel address, and `STRIPE_WEBHOOK_SECRET` comes from step 3
3. In Stripe → Developers → Webhooks, add an endpoint `https://<vercel-address>/api/webhooks/stripe` with the events `checkout.session.completed` and `checkout.session.expired`. It gets its own webhook secret, which goes into Vercel as `STRIPE_WEBHOOK_SECRET`
Every webhook has its own secret, so Vercel and `.env` have different values for `STRIPE_WEBHOOK_SECRET`: Vercel has the one from this endpoint, `.env` keeps the one from `stripe listen`. With the wrong one, Stripe's events get `400` and no order becomes "Betald"
4. Redeploy, since Vercel only reads new variables on a new deploy
