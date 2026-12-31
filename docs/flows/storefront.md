# Flow: storefront pages, cache and cart

```mermaid
flowchart TD
  V[Customer opens name.STORES_DOMAIN] --> P[src/proxy.ts rewrites to /store/slug]
  P --> C{Page in cache?}
  C -- yes --> H[Send the saved page, no database work]
  C -- no --> D{Published store, active owner?}
  D -- no --> N[404 in the store look]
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

## A store design and its preview

```mermaid
flowchart TD
  P[Store page or preview page] --> L[resolveLook store]
  L -- design is null --> K[Parts of the ready style: atelier, pop or noir]
  L -- has a design --> D[storeFrame: designColors, fonts, data attributes]
  D --> H[headerParts, heroParts, cardPartsByName, gridClasses]
  K --> H
  H --> V[HomeView sections in order, or ProductView]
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

- A preview is dynamic. It has no pixels, cart or checkout.
