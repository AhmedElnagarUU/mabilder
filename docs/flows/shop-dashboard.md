# Flow: owner dashboard (/shop)

```mermaid
flowchart TD
  I[Sign in or sign up] --> Q{Has a store?}
  Q -- no --> W[/shop/new: details, then a look/]
  W --> B[Home]
  Q -- yes --> B
  B --> S{Next step}
  S -- no products --> AP[Add a product]
  S -- all hidden --> SP[Show a product]
  S -- draft --> PU[Publish]
  S -- published --> SH[Share the link]
  W --> AG[Gold AI agent link, and a card on Home on phones: ai-agents.md]
  B --> M[Bottom menu: Home, Orders, Add, Products, My store]
  M --> E[Edit a product: the save sends the stock the owner saw]
  E --> K[Server applies only the difference, never below 0]
  E --> D[DeleteProductDialog: type DELETE, in Arabic حذف]
  D -- hide it instead --> H[PUT /api/products/id with active false]
  D -- word is right --> X[DELETE /api/products/id]
```

## My store

`/shop/settings` is the first page on phones: Customize, then the list. On wide screens the side menu holds the same
list, so My store there opens General at once, and Customize is in the main menu, under Products. On a low screen the side menu
scrolls by itself: the logo and the account stay above it, and the page does not move.

```mermaid
flowchart TD
  P[Phone: BottomNav, My store] --> O[/shop/settings: StoreOverview/]
  W[Wide screen: SidebarNav, My store] --> G
  W --> C
  O --> C[/shop/customize/]
  O --> G[/shop/settings/general: StoreSettingsForm/]
  O --> T[/shop/settings/themes/]
  O --> SHP[/shop/settings/shipping/]
  O --> F[/shop/settings/features/]
  O --> S[/shop/settings/seo/]
  O --> X[/shop/settings/pixels/]
  O -- no store --> N[/shop/new/]
  O -- closed by BOCHKE --> CN[ClosedNotice with the reason]
  G & T & F & S & X -- phone: StoreBackLink --> O
```

- Code: `src/app/[locale]/(dashboard)/`, `src/app/[locale]/shop/`, `src/features/shop/`.

## What the store is about

```mermaid
flowchart TD
  C[BusinessCard, at the top of My store and of General: Change] --> P[/shop/settings/business: BusinessForm/]
  P --> K[CategoryPicker: 47 pictures in groups, and a search]
  K -- Next --> Q[What changes and what stays the same]
  Q -- Back --> K
  Q -- Change and see themes --> S[PATCH /api/store with category]
  Q -- Change only --> S
  S -- error --> Q
  S -- saved --> T[Themes that fit come first, or My store]
  S --> R[Ready photo and ready words change only where the seller has none of their own]
```

The theme, the seller's own photo and words, products, orders, name and link are not touched: `updateStore` saves only `category`.

## Going from page to page

The menus and the header stay in place; only the page inside them changes.

```mermaid
flowchart TD
  P[Seller points at a menu link or touches it] --> WL[WarmLink: the whole page is loaded ahead]
  P -- Home or Orders --> SH[Only its loading shape is ready]
  WL --> CL[Click]
  SH --> CL
  CL --> L[DashboardLayout: ShopFrame stays]
  L --> K{Opened in the last minute? unstable_dynamicStaleTime}
  K -- yes --> AT[Opens at once]
  K -- no, or Home and Orders --> LS[loading.tsx: title and shape of that page]
  LS --> SV[page.tsx checks the session and reads the data]
  L --> NO[NewOrdersProvider: GET /api/orders/new for the number on Orders]
  SA[A save: router.refresh] --> CC[All opened pages are forgotten, so the new data shows]
```

- Frame: `src/app/[locale]/(dashboard)/layout.tsx`. `/shop/new` and `/shop/customize` are outside it.
- Shapes: `src/features/shop/components/loading-shapes.tsx`.
- On a store page, a product opens sooner in the same way: `StoreLink`.
