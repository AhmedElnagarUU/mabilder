# Software Requirements: store builder v1

Implements `docs/PRD.md`. `CODE_RULES.md` applies. Requirement ids are used by `docs/store/TEST-PLAN.md`.

## 1. Structure

| Feature folder | Owns | May import |
|---|---|---|
| `src/features/stores/` | store data, slug, publishing, cache tags | auth, billing |
| `src/features/products/` | products | stores |
| `src/features/orders/` | orders, pricing, stock reservation | stores, products, notifications |
| `src/features/storefront/` | what customers see: styles, cart, checkout UI | stores, products, orders (types) |
| `src/features/shop/` | the owner's dashboard UI and bottom menu | all above, uploads |

Routes: owner pages `src/app/[locale]/shop/**`; customer pages `src/app/store/[slug]/**` (own root layout).

## 2. Data

All money is an **integer in minor units** (1 EGP = 100). Never floats.

- **Store** (`stores`): `ownerId` (unique), `slug` (unique), name, category, locale, currency, whatsapp, style,
  accent, headline, tagline, coverUrl, deliveryFee, published, orderCount.
- **Product** (`products`): storeId, name, description, price, oldPrice, stock, sizes, category, photos, active, order.
- **Order** (`orders`): storeId, number (1, 2, 3… per store), customer, items (copied name, photo, size, unit price,
  quantity), subtotal, deliveryFee, total, currency, status, requestId (unique per store), visitorHash.

Zod schemas and types: `types.ts` in each feature.

## 3. Requirements

### Stores
- **ST-1** One store per account. A second create returns `409 store_exists`.
- **ST-2** The slug comes from the name; Arabic letters are written in Latin ones. When it is taken, too
  short, reserved or in another script, a unique suffix is used.
  The owner may change it: 3–40 characters, `a-z 0-9 -`, not reserved (`422 slug_reserved`), not taken (`409 slug_taken`).
- **ST-3** A draft store returns 404 to customers. Publishing needs at least one active product (`409 no_products`).
- **ST-4** A store of a deactivated account returns 404 and takes no orders.

### Products
- **PR-1** Only the owner reads and changes their products. Anyone else gets 404; no session gets 401.
- **PR-2** Name, price above 0, stock 0 or more, and 1–8 photos are required. `oldPrice`, if set, is above `price`.
- **PR-1b** A product save may carry `stockBefore`, the stock the owner saw. The server then changes stock by the
  difference, so items sold while the form was open are not put back.
- **PR-3** A hidden product is not in the store and cannot be ordered.

### Orders
- **OR-1** The server computes all prices from the database. Prices sent by the browser are never used.
  The browser sends `expectedTotal`; if it differs, `409 price_changed` and nothing is saved.
- **OR-2** Stock is reserved with an atomic conditional update per product. If any item fails, items already
  reserved are put back and the answer is `409 out_of_stock` with the product ids. Stock never goes below 0.
- **OR-3** The same `requestId` returns the first order again and never creates a second one.
- **OR-4** A size is required when the product has sizes, and must be one of them.
- **OR-5** 1–20 different lines, quantity 1–10. Phone is validated. Hidden honeypot field. At most 5 orders per visitor per
  hour per store (`429 rate_limited`). The visitor's IP is stored only as a hash.
- **OR-6** Status moves: new → confirmed → shipped → delivered; new, confirmed or shipped → cancelled. Any other
  move returns `409 invalid_status`. Cancelling puts the stock back exactly once.
- **OR-7** The owner is notified. A failed notification never fails the order.

### Access
- **AC-1** Owner writes need an active trial or plan (`402 subscription_required`). Order status changes and reading
  stay allowed after the trial, so paid-for work is never blocked.
- **AC-2** Public responses never contain ownerId, exact stock or other customers' data.

### Storefront
- **SF-1** Pages are built once and served from cache. A store or product save clears that store's cache at once.
- **SF-2** An order clears the cache only when it changes whether a product is sold out.
- **SF-3** The cart stays in the browser, per store.
- **SF-4** `name.<STORES_DOMAIN>` shows the store at `/`. The dashboard is not reachable on a store address.
- **SF-5** Each store sets its own title, description and share image.

### Quality
- **QL-1** Works at 360 px without sideways scrolling; touch targets at least 44 px; labels on every field.
- **QL-2** Arabic is right-to-left everywhere.

## 4. API

| Method and path | Who | Notes |
|---|---|---|
| `GET /api/store` | owner | `{ store }`, 404 `store_not_found` |
| `POST /api/store` | owner | create, 201 |
| `PATCH /api/store` | owner | any subset of settings, `slug`, `published` |
| `GET, POST /api/products` | owner | list, create (201) |
| `PUT, DELETE /api/products/[productId]` | owner | 404 `product_not_found`; PUT takes optional `stockBefore` |
| `GET /api/orders` | owner | newest first, max 200 |
| `PATCH /api/orders/[orderId]` | owner | `{ status }` |
| `POST /api/public/stores/[slug]/orders` | customer | 201 `{ order: { number, total, currency } }` |
| `POST /api/uploads` | owner | new slot `products`: key `stores/{storeId}/products/{uuid}` |

Errors: `{ error, code, errors? }`, as in the rest of the app.

## 5. Caching decision

The Next.js `cacheComponents` / `"use cache"` model needs changes to every page that sets `dynamic`, including
the admin area, which must not be touched. v1 therefore uses the previous, still supported model:

- store pages are statically generated on first visit (`generateStaticParams` returns `[]`);
- reads go through `unstable_cache` with the tag `store:{slug}`;
- route handlers call `revalidateTag(tag, { expire: 0 })`, so the next visitor gets the new version
  (`updateTag` is only for Server Actions, which `CODE_RULES.md` forbids);
- a 5-minute refresh is the safety net for changes made outside the store features, such as a deactivated account.

More than one server needs a shared cache handler (see the release checklist).

## 6. Known limits in v1

- Stock is per product, not per size.
- MongoDB transactions are not used, so a server crash in the middle of an order can leave stock reserved
  without an order. The window is a few milliseconds; the owner can correct stock by hand.
- Requests for random store names each create a small cached "not found" page; hosting must limit cache size.
