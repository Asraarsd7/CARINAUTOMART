# Car In Automart

The online shop for Car In Automart, Khammam: catalogue, vehicle finder, enquiries, checkout and a shop admin.

Next.js (App Router), React, TypeScript, Tailwind CSS and Postgres. Payments by Razorpay, email by Resend.

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

It runs with no configuration. Each service you connect turns more on:

| Connected | What works |
|---|---|
| Nothing | The full catalogue, search, filters, vehicle finder and cart. Orders and enquiries go to WhatsApp or phone. |
| Database | Saved enquiries, returns and order tracking, and the data behind the admin. |
| Database + admin sign-in | The admin at `/admin`. |
| Database + Razorpay | Online checkout. |
| Resend | Order confirmations, dispatch emails and shop notifications. |

Copy `.env.example` to `.env.local` and fill in what you have. Every variable is explained there.

## Set up the database and admin

1. Create a Postgres database (Neon, Supabase or similar), in Mumbai if offered. Use its **pooled** connection string as `DATABASE_URL`.
2. Create the tables and load the 176 products:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
   Both are safe to run again. Seeding never changes a product that already exists, unless you pass `-- --overwrite`, which replaces admin edits.
3. Run `npm run admin:hash`, choose a password of 12 characters or more, and set the two lines it prints plus `ADMIN_EMAIL`.
   In `.env.local`, or in Vercel's settings, paste the values exactly as printed.

If `DATABASE_URL` is set but the database cannot be reached, the build stops, so the shop never goes live with old prices.

Once the tables hold products, the database is the source of truth. `src/data/catalogue.json` is then only the starting copy.

## Deploy to Vercel

1. In Vercel, choose **Add New > Project** and import this repository. Keep the detected Next.js settings. A shop needs a paid plan, as Vercel's free plan is for non-commercial use.
2. Set up the database as above, from your own computer, **before** the first deployment that uses it.
3. Under **Settings > Environment Variables**, add the variables from `.env.example`. Set `SITE_URL` to the final address.
4. Deploy. Later changes to environment variables, or seeding after a deployment, need a **redeploy** to show.
5. Under **Settings > Domains**, add `carinautomart.com` and `www.carinautomart.com`, and point the DNS as Vercel shows. Do this last: it replaces the current site.

`vercel.json` runs the server in Mumbai. Old addresses redirect to their new pages (`next.config.ts`).

### Razorpay

1. Start with **test mode** keys: `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
2. In the Razorpay dashboard, add a webhook:
   - URL: `https://carinautomart.com/api/webhooks/razorpay`
   - Events: `payment.captured`, `order.paid`, `payment.failed`, `refund.processed`
   - Secret: a long random value, also set as `RAZORPAY_WEBHOOK_SECRET`
3. Redeploy, place a test order, and check it shows as paid in `/admin/orders`. Then refund it and check that too.
4. Switch to live keys, with a live-mode webhook, and redeploy.

An order counts as paid only after the server has checked Razorpay's signature and asked Razorpay for the payment's amount, order and status.

### Email

Verify the domain in Resend, then set `RESEND_API_KEY`, `EMAIL_FROM` and `SHOP_NOTIFY_EMAIL`.

## Where things are

```
src/app/(store)      Shop pages
src/app/admin        Admin pages and their server actions
src/app/api          Cart prices, checkout, webhook, enquiries, tracking, uploaded photos
src/components       Interface; admin/ holds the admin's own
src/lib              Catalogue, search, orders, payment, sign-in, validation
src/data             Bundled catalogue, shop details, policies
db                   SQL migrations, applied in name order
scripts              Catalogue import, database, admin password
research             Source material from the previous site. Not deployed.
docs                 Design direction, catalogue audit and handover notes
```

- **Colours, type and spacing:** the `@theme` block in `src/app/globals.css`.
- **Policies:** `src/data/policies.tsx`. These are edited in code, not in the admin.
- **Prices:** the browser only ever sends product and quantity. The server prices every cart and order.

`npm run catalogue:import` rebuilds `src/data/catalogue.json`, `public/media` and `docs/CATALOGUE-AUDIT.md` from `research/`. It is not needed in normal use.

## Checks

```bash
npm run typecheck
npm run lint
npm test                    # unit tests

npm run test:e2e:build      # builds the copies the browser tests use
npm run test:e2e            # shop on desktop, tablet and phone, search on iPad sizes, accessibility

npm run test:webkit         # dialogs in Safari's engine; see docs/REDESIGN.md
```

To include orders, payments and the admin, set `TEST_DATABASE_URL` for both browser-test commands, pointing at a **throwaway** database that has been migrated and seeded. These tests write to it. They use local stand-ins for Razorpay and Resend, so nothing is charged or sent. Run `npm run test:e2e:build` again before each run: the last one leaves a sold-out product page in its cache.
