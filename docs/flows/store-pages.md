# Flow: the pages of a store

```mermaid
flowchart TD
  L[My store, Pages] --> R[getOwnerPages]
  R --> A[About us, Contact us, Delivery and returns, Questions: saved ones, or their ready words in the store's language]
  R --> O[The seller's own pages]
  L -- switch --> P["PATCH /api/store-pages/slug: shown"]
  L -- Add a page --> T[Empty, Size guide, Return rules, How to order, Our branches]
  T --> F[Form, with the page beside it on a computer]
  A --> F
  O --> F
  F -- save --> S[(storePages)]
  P --> S
  S --> C[Clear tag store:slug]
```

```mermaid
flowchart LR
  V[Customer] --> M[Menu: Home, All products, categories with photos, pages]
  M --> X["/products"]
  M --> Y["/c/category"]
  M --> Z["/about, /contact, /delivery, /questions, or an own page"]
  Z --> Q{Page is shown?}
  Q -- no --> N[404]
  Q -- yes --> D[Words, photo, table, questions, button]
```

- Code: `src/features/store-pages/`, `src/app/api/store-pages/`, `src/app/store/[slug]/[page]/`, `src/app/store/[slug]/products/`.
- The four ready pages are hidden until the seller turns them on, so no store shows words its seller has not read. They cannot be deleted.
- The ready words hold only what is true for every store: no days, prices or promises.
- Contact us shows the WhatsApp number and the address, hours and Instagram of the foot of the store (`stores/ending.ts`). Changing them on
  one place changes both.
- Delivery and returns takes its prices, days and free delivery from Shipping (`deliveryRows` in `stores/shipping.ts`).
- The address of an own page is made from its title and stays when the title changes.
- The page beside the form is the store itself in a frame (`/preview/customize`). The form sends it the words with `postMessage`; nothing
  is saved until the seller saves.
- Landing pages (`docs/flows/landing-pages.md`) are something else: they sell one product at an address of their own.
