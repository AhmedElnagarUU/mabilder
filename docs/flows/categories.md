# Flow: categories

```mermaid
flowchart TD
  A[Products or Categories page opens] --> B[getOwnerCategories]
  B --> C[(categories: the saved ones, in the seller's order)]
  B --> D[(products: the names they hold)]
  C --> E{A name without a saved category?}
  D --> E
  E -- yes --> F[Save it at the end, with a free address made from its name]
  E -- no --> G[List: photo, name, number of products]
  F --> G
```

```mermaid
flowchart LR
  N[Add, or a new name in the product form] --> K[Clear tag store:slug]
  R[New name] --> P[Its products get the name too, its address stays] --> K
  T[Choose products] --> U[They move here from the category they were in] --> K
  O[New order] --> K
  X[Delete] --> Y[Its products stay, without a category] --> K
  K --> V["Next visit: menu, home page, filters, /c/address, sitemap"]
```

- Code: `src/features/categories/`, `src/app/api/categories/`, `src/app/store/[slug]/c/[category]/`.
- A product holds the name of one category. That keeps the product API and the AI agent tools as they were, and older products need no
  change in the database.
- The address keeps the letters of the name, so an Arabic name gives an Arabic address. It never changes, so shared links keep working.
- Customers see no hidden category and none without a product to show. Products of a hidden category stay in all products.
- Without a photo of its own a category shows the photo of its newest product. Without a title or text for search engines it gives
  its name and description.
