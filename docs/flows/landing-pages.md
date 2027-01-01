# Landing pages: one page that sells one product

A seller makes up to 5 pages, with or without a store; customers order on them, and the orders join the seller's one list.

## Make, change and publish

```mermaid
flowchart TD
  S["Seller: shop/pages, or an AI agent"] --> C["POST /api/pages: createPage"]
  C --> A{"requireAccess: trial or plan active?"}
  A -- no --> E402["402 subscription_required"]
  A -- yes --> P{"insertPage: a free place from 1 to 5?"}
  P -- no --> E409L["409 page_limit"]
  P -- yes --> D["Draft with starterSections, version 1, previewUrl"]
  D --> U["PATCH /api/pages/id: updatePage with version"]
  D --> K["POST /api/pages/id/link: linkPage"]
  D --> Z["POST /api/pages/id/undo: undoPage"]
  U --> V{"Same version as saved?"}
  K --> V
  V -- no --> E409C["409 page_changed"]
  V -- yes --> R{"Online after this save, and something missing?"}
  Z --> R
  R -- yes --> E409R["409 not_ready with missing"]
  R -- no --> W["updatePageRecord: content, version + 1, one previous content"]
  W --> DB[("landing_pages")]
  W --> Q{"Linked to a store product?"}
  Q -- yes --> L["Product, stock, currency, WhatsApp and fee are read live from the store"]
  Q -- no --> O["Product and terms are the page's own; stockBefore keeps sold items sold"]
```

Undo brings back the content, never the stock and never published. Unlinking copies the store product into the page.

## A customer orders

```mermaid
flowchart TD
  F["Order form on the page"] --> R["POST /api/public/pages/slug/orders: placePageOrder"]
  R --> G{"getPageSale: published, owner active, store of the owner not closed by BOCHKE, nothing missing?"}
  G -- no --> E404["404 page_not_found"]
  G -- yes --> V{"Fields valid?"}
  V -- no --> E400["400 invalid_request"]
  V -- yes --> B{"bookOf: does the seller have a store?"}
  B -- yes --> SB["The store's order book"]
  B -- no --> OB["The book owner:ownerId"]
  SB --> I["placeIn: honeypot, requestId, 5 orders per visitor per hour"]
  OB --> I
  I -- "too many" --> E429["429 rate_limited"]
  I --> T{"expectedTotal equals the server's total?"}
  T -- no --> E409P["409 price_changed"]
  T -- yes --> K{"takeStock: store product if linked, else the page"}
  K -- "not enough" --> E409S["409 out_of_stock"]
  K -- taken --> N["takeNumber: a later store goes on after the owner's numbers"]
  N --> O[("orders, with pageId and pageName")]
  O --> M["notify order_received"]
  M --> OK["201 number, total, currency"]
  O --> X["Seller cancels: putStockBack, once, to where it was taken"]
```
