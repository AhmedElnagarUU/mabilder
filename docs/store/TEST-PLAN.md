# Test plan: store builder v1

Implements `docs/store/SRS.md`. Requirements come from `docs/PRD.md`. Status of each check is tracked in the table below.

## 1. Scope

In scope: stores, products, orders, access rules, storefront pages and cache, quality rules (360 px, touch size, labels, Arabic right-to-left).

Out of scope for v1: real payment, real email delivery, real uploads on production (see `docs/store/RELEASE-CHECKLIST.md`), AI features (M5), the admin area.

## 2. Test levels and commands

| Level | What it covers | Command |
|---|---|---|
| Static checks | Lint and types | `npm run lint`, `npx tsc --noEmit`, `npx tsc -p tsconfig.generator.json --noEmit` |
| Content checks | English and Arabic texts match | `npm run check:messages` |
| Build | Production build | `npm run build` |
| Unit | Pure rules (zod schemas, pricing, slug, status moves) | `npm test` |
| API | Route behaviour and status codes (after build; uses port 3100 and a `_test` database) | `npm run test:api` |
| Browser | Pages at 360 px and 1440 px, Arabic and English, forms, cart and checkout | Manual checklist in section 4 |

`npm run test:api` needs MongoDB and a finished build. Fix every failure before release.

## 3. Requirement checks

Status values: `not run`, `pass`, `fail`, `blocked`.

| ID | What is tested | Level | Steps | Expected result | Status |
|---|---|---|---|---|---|
| ST-1 | One store per account | API | Create a store with `POST /api/store`. Send the same request again. | First call returns 201. Second call returns 409 `store_exists`. | pass |
| ST-2 | Slug rules | API | Create a store with a name that gives a taken or reserved slug. Then `PATCH /api/store` with a slug that is too short, has bad characters, is reserved, or is taken. | A unique suffix is used when needed. Bad slugs return 422 `slug_reserved` or 409 `slug_taken`, or a validation error. | pass |
| ST-3 | Draft is hidden; publish needs a product | API, Browser | Open a draft store URL as a customer. Publish with no products. Add an active product and publish. | Draft returns 404. Publish with no products returns 409 `no_products`. After publish the store opens. | pass |
| ST-4 | Deactivated account | API | Deactivate the owner account. Open the store URL. Try to place an order. | Store returns 404. Order is not saved. | pass |
| PR-1 | Only the owner reads and changes products | API | As owner B, call `GET`, `PUT`, `DELETE` on owner A's product. Call with no session. | Owner B gets 404 `product_not_found`. A request with no session gets 401. | pass |
| PR-2 | Product required fields | API | Create products with no name, price 0, negative stock, 0 photos, 9 photos, and `oldPrice` at or below `price`. | Each bad input is rejected. A valid product returns 201. | pass |
| PR-3 | Hidden product is not sold | API, Browser | Hide a product. Check the store page. Place an order with that product. | Product is not in the store. Order is rejected. | pass |
| OR-1 | Server sets all prices | API | Send an order with a wrong unit price in the body. Send an `expectedTotal` that is wrong. | Stored prices come from the database. Wrong total returns 409 `price_changed` and nothing is saved. | pass |
| OR-2 | Atomic stock reservation with put-back | API | Order two products where the second has no stock. Check stock of the first. | Answer is 409 `out_of_stock` with product ids. First product stock is put back. No stock is below 0. | pass |
| OR-3 | Same `requestId` gives one order | API | Send the same order twice with the same `requestId`. | Second call returns the first order. Only one order exists. | pass |
| OR-4 | Size rules | API | Order a product with sizes with no size, and with a size not in the list. | Both are rejected. A listed size is accepted. | pass |
| OR-5 | Limits, phone, honeypot, rate limit, hashed IP | API | Send 21 lines. Send quantity 11. Send an invalid phone. Fill the honeypot. Send 6 orders from one visitor in one hour. Check the stored visitor field. | Limits return 400. Honeypot is silently not saved. 6th order returns 429 `rate_limited`. Stored value is a hash, not the IP. | pass |
| OR-6 | Status moves and cancel | API | Move status along each allowed path. Try a move not allowed. Cancel a new order twice. | Allowed moves work. Other moves return 409 `invalid_status`. Stock goes back once only. | pass |
| OR-7 | Notification never fails an order | API | Break the notification step. Place an order. | Order is saved and returns 201. Owner notification failure does not change the result. | pass |
| AC-1 | Access after the trial | API | With an expired trial, try a product write and a store write. Then change an order status and read orders. | Writes return 402 `subscription_required`. Order status change and reads still work. | pass |
| AC-2 | Public data is limited | API | Read the public store and order responses. Check for owner id, exact stock, other customers' data. | None of these fields appear. | pass |
| SF-1 | Cached pages and clear on save | Browser, API | Visit a store. Save a store or product change. Visit again. | Page shows the new data on the next visit. | pass |
| SF-2 | Order clears cache only for sold out | API, Browser | Place an order that leaves stock above 0. Place an order that makes a product sold out. | Cache is kept in the first case. Cache is cleared in the second case, so the product shows as sold out. | pass for sold out; not run: cache kept while stock is left |
| SF-3 | Cart stays in the browser, per store | Browser | Add items to store A. Open store B. Reload store A. | Store A cart stays. Store B cart is empty. | pass |
| SF-4 | Store address and dashboard | Browser | Open `name.<STORES_DOMAIN>` (or `/store/name` when no domain is set). Try to open the dashboard on that address. | Store shows at `/`. Dashboard is not reachable there. | pass |
| SF-5 | Own title, description and share image | Browser | Set different title, description and image for two stores. Check page head tags. | Each store shows its own values. | pass for title and image; not run: custom description |
| QL-1 | 360 px, touch size, labels | Browser | Open every screen at 360 px. Check for sideways scroll. Check button size and field labels. | No sideways scroll. Touch targets at least 44 px. Every field has a label. | pass |
| QL-2 | Arabic is right-to-left | Browser | Set the store to Arabic. Open every customer and owner screen. | Layout is right-to-left on every screen. | pass at 360 px; not run: 1440 px |

Last run: 2026-12-31, on a local production build with MongoDB 7. Browser checks ran in emulated phone Chromium,
not on a real phone.

## 4. Manual phone checklist

Done so far with an automated browser: the whole English journey at 360-390 px (create, add 3 products by image link,
publish, order, confirm, cancel with stock put back), and Arabic order, dashboard and store pages at 360 px. The boxes
stay open until a person does them on a real phone. Photo upload ran in a phone-sized Chromium
against a local S3 test server: photos are made smaller, turned the right way up, and saved as WebP, or as JPG when the
browser cannot write WebP (simulated). It has not run on a real iPhone or against the real Cloudflare R2.

Run on a phone-sized browser and at 1440 px. Do it in English and in Arabic. Each item needs a tick.

- [ ] Create a store (English, 360 px)
- [ ] Create a store (English, 1440 px)
- [ ] Create a store (Arabic, 360 px)
- [ ] Create a store (Arabic, 1440 px)
- [ ] Add a product with photos, price and stock (English, 360 px)
- [ ] Add a product with photos, price and stock (Arabic, 360 px)
- [ ] Publish the store (English and Arabic)
- [ ] Place an order from the store on a phone (English and Arabic)
- [ ] Change the order status in the dashboard (English and Arabic)
- [ ] Cancel an order and check stock went back (English and Arabic)
- [ ] Check the store at 360 px and 1440 px in both languages: no sideways scroll

## 5. Security checks

- [x] Owner B cannot read, change or delete owner A's product (404).
- [x] Owner B cannot read or change owner A's order (404).
- [x] A forged price in the order body is ignored; the server price is used.
- [x] A forged `expectedTotal` returns `409 price_changed` and saves nothing.
- [x] A hidden product cannot be ordered and does not show in the store.
- [x] A reserved store address is refused (`422 slug_reserved`).
- [x] The visitor IP is stored only as a hash.
- [x] Private data (owner id, exact stock, other customers) is not in public pages or responses, and not in the cache.

## 6. Exit criteria

- All automated checks in section 2 pass.
- No open critical or high bug.
- The manual checklist in section 4 is done on one real iPhone and one real Android phone.
