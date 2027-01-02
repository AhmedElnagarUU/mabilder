# Flow: storefront pages, cache and cart

```mermaid
flowchart TD
  V[Customer opens name.STORES_DOMAIN] --> P[src/proxy.ts rewrites to /store/slug]
  P --> C{Page in cache?}
  C -- yes --> H[Send the saved page, no database work]
  C -- no --> D{Published store, active owner?}
  D -- no store --> N[404: page not found]
  D -- not published --> Q[404: this store isn't open yet, in the store's language]
  D -- yes --> R[Render the ready style or the design and save the page]
  R --> H
  H --> A[Add to cart: kept in the browser, per store]
  A --> O[Checkout: see store-orders.md]
```

```mermaid
flowchart LR
  S[Owner saves store or product] --> T[Clear tag store:slug]
  X[Order makes a product sold out, or a cancel brings it back] --> T
  T --> F[Next visit renders fresh data]
```

- Code: `src/proxy.ts`, `src/app/store/[slug]/`, `src/features/storefront/`, `src/features/stores/cache.ts`.
- Without `NEXT_PUBLIC_STORES_DOMAIN` a store lives at `/store/slug` on the app's own address.

## The sizes of a store photo

```mermaid
flowchart TD
  A[Photo in a store page: photoSrcSet] --> B{Photo in our own bucket? ownPhotoPath}
  B -- no, or S3_PUBLIC_BASE_URL is empty --> C[The photo's own address, as it is]
  B -- yes --> D[srcset: 256, 640 and 1080 wide through /_next/image, and the full photo]
  D --> E[The browser takes the size its screen needs]
  E -- full size --> C
  E -- smaller --> F{"/_next/image: allowed address and width?"}
  F -- no --> G[400]
  F -- yes --> H{Made before?}
  H -- yes --> I[Send it from the disk]
  H -- no --> J["GET /api/photos/storeId/file: openOwnPhoto"]
  J -- a name that is no store photo --> K[404]
  J --> L[(Bucket: readFile)]
  L -- the keys may not read --> M[Redirect to the photo's public address]
  L --> N[Make it smaller, keep it in .next/cache/images, send it]
  M --> N
```

- The bucket's address is read while the server runs, so the ready Docker image works with any bucket.
- The widths are in `next.config.ts` and `storefront/photo-sizes.ts`. The saved sizes take 500 MB of disk at most; the ones not used
  for the longest time go first. A photo above 50 million pixels is sent as it is.
- `cardSizes` says how wide a product photo is in each product list. Add a new list there.

## A store design and its preview

```mermaid
flowchart TD
  P[Store page or preview page] --> L[designOf store]
  L -- design is null --> K[One of 20 ready designs, with the owner's accent colour]
  L -- has a design --> D[storeFrame: designColors, fonts, data attributes]
  K --> D
  D --> H[StoreHeader, heroParts, ProductCard, Footer: one set of parts for every store]
  H --> W{Own cover photo?}
  W -- no --> Z[Sample photo of the store's niche]
  W -- yes --> V
  Z --> V[HomeView sections in order, or ProductView]
  S[updateStore with style] --> N[design set to null]
  A[setStoreDesign: active plan, zod check] -- invalid --> E[invalid_request]
  A --> C[Save design and words, clearStoreCache]
  T[Visitor opens /preview/token] --> G[designs getPreview]
  G --> F{Draft found, not expired, owner active?}
  F -- no --> X[404]
  F -- yes --> O[overlayDraft over the store, published or not]
  O --> V
  V --> B[Links stay in the preview, buying is off, noindex]
```

- What a store sells (`stores/niches.ts`) decides its suited looks, sample photo and ready texts.
- Ready looks: `stores/ready-designs.ts`. Styles: `storefront/styles/css/`, one file per page part.
- Creating a store and the Themes page show a picture of the example store of each look (`stores/look-pictures.ts`,
  `public/looks/`). After a change to a ready look, its styles or its example, make them again: `scripts/make-look-pictures.ts`.
- The four looks offered first differ in first screen and page colour (`tests/pipeline/niches.test.ts`).
- Niche photos in `public/niches/` and `public/examples/` come from Unsplash (free licence).
- A preview is dynamic. It has no pixels, cart or checkout.
