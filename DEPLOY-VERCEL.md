# Deploy True Corner Home on Vercel

The current Grok Build app can keep running. This guide moves the same code to Vercel and, when ready, to `https://truecornerhome.com`.

## 1. Put the code on the default branch

Vercel should import the GitHub repository `strlord55887799/True-corner-home` and use the `main` branch.

## 2. Create the Vercel project

1. In Vercel, choose **Add New Project** and import `True-corner-home`.
2. Framework preset: Next.js.
3. Build command: `npm run build`. That command runs `next build` and then `node scripts/migrate.mjs`.
4. Output: leave the Next.js default.
5. Do not set `CURSOR_APP_ID`. Owner pages then use the password login instead of Grok Build sign-in.

## 3. Create Postgres

Create a Postgres database, from Vercel Postgres, Neon, or another host that gives a connection string. Copy the connection string into `DATABASE_URL`.

Vercel must have `DATABASE_URL` available at **build** time, not only at runtime, because migrations run during `npm run build`. If the first build happens before the database exists, add the variable and redeploy, or run:

```bash
DATABASE_URL='postgres://...' npm run migrate
```

## 4. Set environment variables

Set these for Production, and for Preview if preview deployments should use the same services:

| Name | Value |
| --- | --- |
| `SITE_URL` | `https://truecornerhome.com` after the domain is attached. Until then, use the Vercel URL, for example `https://true-corner-home.vercel.app`. No trailing slash. |
| `DATABASE_URL` | Postgres connection string |
| `STRIPE_SECRET_KEY` | Live or test Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for `https://truecornerhome.com/api/stripe/webhook` |
| `RESEND_API_KEY` | Resend API key with permission to send email and manage contacts |
| `RESEND_FROM` | A sender Resend accepts. `onboarding@resend.dev` works only for the Resend account owner's address until a domain is verified. |
| `RESEND_AUDIENCE_ID` | Optional. Resend audience/segment id. Defaults to `f078c4e0-1b88-4792-a6ff-708959ab376d`. |
| `RESEND_WEBHOOK_SECRET` | Svix signing secret for `https://truecornerhome.com/api/resend/webhook`. |
| `OWNER_PASSWORD` | Password for `/orders` and `/promo` |
| `SESSION_SECRET` | Long random string used to sign the owner cookie |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | Optional. Google Ads tag ID in the form `AW-XXXXXXXXX`. Leave unset to load no Ads tag. |
| `NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL` | Optional. Conversion label used with the Ads ID after a paid Stripe order. |
| `NEXT_PUBLIC_GA_ID` | Optional. GA4 measurement ID. When set, a paid order also sends a `purchase` event. |

`NEXT_PUBLIC_` values are included in the browser build. Set them before the production build and redeploy after changing them.

`CURSOR_APP_ID` is set by Grok Build only. Leave it unset on Vercel.

## 5. Deploy

Deploy the project. Then open the Vercel URL and check `/`, `/shop`, `/google-feed.xml`, and `/sitemap.xml`. Canonical URLs, feeds, and the sitemap use `SITE_URL`.

## 6. Attach truecornerhome.com

1. In the Vercel project, open **Settings → Domains** and add `truecornerhome.com` and `www.truecornerhome.com`.
2. At the domain registrar, add the DNS records Vercel shows. Typically an `A` record for the apex and a `CNAME` for `www`.
3. Wait until Vercel shows the domain as valid.
4. Set `SITE_URL` to `https://truecornerhome.com` and redeploy so feeds, canonical URLs, emails, and Stripe return URLs use that domain.
5. In Stripe, allow the new domain if the account restricts checkout domains.
6. In Google Merchant Center, claim `https://truecornerhome.com` and submit `https://truecornerhome.com/google-feed.xml`.

## 7. Move existing orders and subscribers

On the machine that can read the current database:

```bash
DATABASE_URL='current-postgres-url' node scripts/export-data.mjs store-export.json
DATABASE_URL='vercel-postgres-url' npm run migrate
DATABASE_URL='vercel-postgres-url' node scripts/import-data.mjs store-export.json
```

The export includes `orders`, `contact_messages`, `subscribers`, and `rate_limits`. Keep `store-export.json` private. It contains customer names, emails, and addresses.

Local development without `DATABASE_URL` still uses PGlite in `.pglite/`.
