# Flow: storefront pages, cache and cart

```mermaid
flowchart TD
  V[Customer opens name.STORES_DOMAIN] --> P[src/proxy.ts rewrites to /store/slug]
  P --> C{Page in cache?}
  C -- yes --> H[Send the saved page, no database work]
  C -- no --> D{Published store, active owner?}
  D -- no --> N[404 in the store look]
  D -- yes --> R[Render the chosen style and save the page]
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
