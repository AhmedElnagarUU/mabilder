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
  B --> M[Bottom menu: Home, Orders, Add, Products, My store]
  M --> E[Edit a product: the save sends the stock the owner saw]
  E --> K[Server applies only the difference, never below 0]
  E --> D[DeleteProductDialog: type DELETE, in Arabic حذف]
  D -- hide it instead --> H[PUT /api/products/id with active false]
  D -- word is right --> X[DELETE /api/products/id]
```

- Code: `src/app/[locale]/shop/`, `src/features/shop/`.
