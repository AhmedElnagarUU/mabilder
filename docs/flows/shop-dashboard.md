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
list, so My store there opens General at once, and Customize is in the main menu, under Products.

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

- Code: `src/app/[locale]/shop/`, `src/features/shop/`.
