# Release checklist: store builder v1

Use with `docs/store/TEST-PLAN.md` and `docs/store/SRS.md`. Tick each item when it is done and checked.

## Before release

- [ ] All checks in `docs/store/TEST-PLAN.md` section 2 are green (lint, types, checks, build, `npm test`, `npm run test:api`).
- [ ] `npm audit` shows 0 high and 0 critical issues.
- [ ] `docs/STATUS.md` is updated for the release.
- [ ] Arabic text has been reviewed by a person who reads Arabic.
- [ ] Manual checklist in `docs/store/TEST-PLAN.md` section 4 is done on one real iPhone and one real Android phone.
- [ ] No open critical or high bug.

## Hosting and domain

- [ ] Wildcard DNS record `*` points to the server.
- [ ] Wildcard certificate is installed for `*.<stores domain>`.
- [ ] A separate domain for stores is used (advised), not the main app domain.
- [ ] `NEXT_PUBLIC_STORES_DOMAIN` is set at BUILD time. Changing it later needs a new build.
- [ ] One server, or a shared cache handler if there is more than one server (SRS section 5).
- [ ] Trusted proxy is set so it sends `x-forwarded-for`. Rate limiting uses this header.
- [ ] Hosting choice is made (PRD section 8, item 3).

## Database

- [x] Managed MongoDB is used: MongoDB Atlas.
- [ ] Atlas allows only the address of the server (Network Access).
- [ ] Daily backup is on.
- [ ] A restore has been tried once, on a copy, and the data was checked.
- [ ] Indexes are created in production.

## Environment variables

| Name | What it is for | Required? |
|---|---|---|
| `MONGODB_URL` | MongoDB connection | Yes |
| `MONGODB_DB_NAME` | Database name | Yes |
| `BETTER_AUTH_SECRET` | Login secret | Yes |
| `BETTER_AUTH_URL` | Login site address; also the address AI agents connect to and the one shown in the guide | Yes, at build time too |
| `NEXT_PUBLIC_APP_URL` | App address; also used for the S3 CORS origin | Yes, at build time |
| `NEXT_PUBLIC_STORES_DOMAIN` | Stores domain, used at build time | For subdomains; at build time. Empty means `/store/name` |
| `S3_ENDPOINT` | Cloudflare R2: `https://<account id>.r2.cloudflarestorage.com`. Amazon S3: empty | For R2 |
| `S3_BUCKET` | Photo bucket name | For photo uploads |
| `S3_REGION` | Photo bucket region (`auto` for R2) | For photo uploads |
| `S3_ACCESS_KEY_ID` | S3 access key | For photo uploads |
| `S3_SECRET_ACCESS_KEY` | S3 secret key | For photo uploads |
| `S3_PUBLIC_BASE_URL` | Public address of uploaded photos | For photo uploads |
| `S3_PRIVATE_BUCKET` | Second bucket for payment screenshots, with no public address | For payment screenshots |
| `BEHIND_CLOUDFLARE` | `no` when the site is not behind Cloudflare | Without Cloudflare |
| `INQUIRY_HASH_SECRET` | Secret for hashing visitor data | Advised; falls back to `BETTER_AUTH_SECRET` |
| `EMAIL_TRANSPORT` | `resend` sends real emails; `none` sends nothing | For emails |
| `RESEND_API_KEY` | Resend key | For emails |
| `EMAIL_FROM` | Sender address, on a domain verified in Resend | For emails |
| `CRON_SECRET` | Secret for the notification dispatch cron job | Yes, for the email cron job |
| `POLAR_ACCESS_TOKEN` | Billing access | For Pro subscriptions |
| `POLAR_ORGANIZATION_ID` | Billing organization | For Pro subscriptions |
| `POLAR_WEBHOOK_SECRET` | Billing webhook check | For Pro subscriptions |
| `POLAR_PRODUCT_ID_PRO` | Pro plan product | For Pro subscriptions |
| `POLAR_SERVER` | Billing server (sandbox or live) | For Pro subscriptions |
| `PRO_PRICE_EGP` | Pro plan price in EGP | For Egyptian wallet payments |
| `ADMIN_EMAIL` | Admin login email | For the admin area |
| `ADMIN_PASSWORD` | Admin login password | For the admin area |
| `ADMIN_SESSION_SECRET` | Admin session secret | For the admin area |


## Files

- [ ] The photo bucket is created (Cloudflare R2 or Amazon S3) with a key that can read and write.
- [ ] R2 only: the bucket has a public custom domain, and `S3_PUBLIC_BASE_URL` is that address.
- [ ] Bucket CORS allows `PUT` from the app origin (`NEXT_PUBLIC_APP_URL`) with header `Content-Type`.
- [ ] A test photo upload works from the production app.

## Email provider

- [x] A real email provider is chosen: Resend.
- [ ] The sending domain is verified in Resend, and `EMAIL_TRANSPORT=resend` and `RESEND_API_KEY` are set.
- [ ] `EMAIL_FROM` is set.
- [ ] Owner notification for a new order arrives by email.

## Billing

- [ ] Polar product for the Pro plan exists and `POLAR_PRODUCT_ID_PRO` is set.
- [ ] Polar webhook uses `POLAR_WEBHOOK_SECRET` and works.
- [ ] `PRO_PRICE_EGP` is set.
- [ ] Trial end and paid plan work (AC-1).

## Monitoring

- [ ] Error logs are visible to the owner.
- [ ] An uptime check on the app and a sample store address is set up.
- [ ] Cron job for `POST /api/internal/notifications/dispatch` is set with `x-cron-secret`.

## First-hour smoke test on production

- [ ] Create a store.
- [ ] Add one product with a real photo.
- [ ] Publish the store and open its address.
- [ ] Place one order from a phone.
- [ ] Change the order status.
- [ ] Cancel the order and check stock went back.
- [ ] Open the store in Arabic and in English.

## Rollback steps

- [ ] Keep the previous build ready to deploy.
- [ ] If the release fails, deploy the previous build.
- [ ] Check the smoke test again on the previous build.
- [ ] Restore the database only if the data was changed badly, using the tried backup.

## Known limits in v1 (SRS section 6)

- [ ] Stock is per product, not per size. Owner told.
- [ ] No database transactions. A server crash during an order can leave stock reserved without an order. Owner can fix stock by hand. Owner told.
- [ ] Random store names each create a small cached "not found" page. Hosting limits cache size.

## Owner decisions still open (PRD section 8)

- [x] Are there real customers using the website builder today? No (2026-12-31), so it was removed.
- [ ] May the website parts of the admin area be removed or replaced with store numbers?
- [ ] After the trial, should an unpaid store stay online? (v1 keeps it online.)
- [x] Hosting: a VPS with Docker (`docs/deploy.md`).
- [ ] The stores domain.

## AI agents (MCP)

- [ ] The app is online with https on the normal port. Claude and ChatGPT connect from their own servers.
- [ ] Connect from the real Claude app and the real ChatGPT app: sign in, Allow, read the store, change a product, remove the agent.
- [ ] The hosting or CDN limits requests to `/api/oauth/register` (anyone can call it; unused entries are deleted after 7 days).
