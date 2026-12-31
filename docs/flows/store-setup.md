# Store setup: create, add products, publish, and how saves clear the cache (store builder v1)

The owner creates a store and publishes it; each save clears the store's cache, and the next visit rebuilds the page.

```mermaid
flowchart TD
  O["Owner creates store in /shop"] --> CS["POST /api/store"]
  CS --> AC{"Active trial or plan?"}
  AC -- no --> E402["402 subscription_required"]
  AC -- yes --> EX{"Owner already has a store?"}
  EX -- yes --> E409["409 store_exists"]
  EX -- no --> SL["Slug from name: unique suffix if taken, too short, reserved or not Latin"]
  SL --> DR["Store saved as draft, published false"]
  DR --> AP["Owner adds product: POST /api/products"]
  AP --> UP["Photos first: POST /api/uploads, key stores/storeId/products/uuid"]
  UP --> PV{"Name, price above 0, stock 0 or more, 1-8 photos, oldPrice above price?"}
  PV -- no --> E400["400 invalid_request, nothing saved"]
  PV -- yes --> PS["Product saved, active"]
  PS --> SC["Store cache cleared: revalidateTag store:slug, expire 0"]
  DR --> PB["Owner publishes: PATCH /api/store with published true"]
  PB --> NP{"At least one active product?"}
  NP -- no --> E409N["409 no_products, stays draft"]
  NP -- yes --> PU["Store published"]
  PU --> SC
  SC --> V["Customer visits store address"]
  V --> DF{"Store published and owner account active?"}
  DF -- no --> N404["404, nothing shown"]
  DF -- yes --> BD["Page built once: unstable_cache tag store:slug, then served from cache"]
  BD --> PG["Store page shown to customer"]
  PG --> RB["Owner saves again: cache cleared, next visit rebuilds the page"]
  RB --> SC
```
