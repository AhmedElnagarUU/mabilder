# Store setup: create, add products, publish, and how saves clear the cache (store builder v1)

The owner creates a store and publishes it; each save clears the store's cache, and the next visit rebuilds the page.

```mermaid
flowchart TD
  O["Owner creates store in /shop"] --> CS["POST /api/store"]
  CS --> AC{"Active trial or plan?"}
  AC -- no --> E402["402 subscription_required"]
  AC -- yes --> EX{"Owner already has a store?"}
  EX -- yes --> E409["409 store_exists"]
  EX -- no --> SL["Slug from name, Arabic in Latin letters: unique suffix if taken, too short, reserved or another script"]
  SL --> DR["Store saved as draft, published false"]
  DR --> AP["Owner adds product: POST /api/products"]
  AP --> UP["Photos first: see the photo upload flow below"]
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
  DF -- no --> N404["404: not open yet, or not found"]
  DF -- yes --> BD["Page built once: unstable_cache tag store:slug, then served from cache"]
  BD --> PG["Store page shown to customer"]
  PG --> RB["Owner saves again: cache cleared, next visit rebuilds the page"]
  RB --> SC
```

## Photo upload

Each photo is made smaller in the browser, then goes straight to the storage (Cloudflare R2 or Amazon S3).

```mermaid
flowchart TD
  P["ImageUploadButton: owner picks photos"] --> CK{"checkFile: JPG, PNG or WebP, up to 25 MB?"}
  CK -- no --> EF["Error under the button, nothing sent"]
  CK -- yes --> SH["shrinkImage, one photo at a time: longest side 1600 px, payment screenshots 2400 px"]
  SH --> WB{"Can the browser write WebP?"}
  WB -- yes --> WP["WebP"]
  WB -- "no (Safari)" --> JP["JPG on a white background"]
  WP --> SM{"Smaller than the original?"}
  JP --> SM
  SH -- "photo cannot be opened" --> OR["Original file"]
  SM -- no --> OR
  SM -- yes --> RQ["POST /api/uploads with type and size"]
  OR -- "over 8 MB" --> EF
  OR --> RQ
  RQ --> OK{"Store found, access active, storage set up?"}
  OK -- no --> ER["404 store_not_found, 402 subscription_required or 503 uploads_unavailable (the server log names the empty S3_ settings)"]
  OK -- yes --> PUT["Browser sends the photo with the presigned PUT"]
  PUT -- "refused or no connection" --> NS["not_stored: message with try again"]
  PUT --> URL["publicUrl added to the form: S3_PUBLIC_BASE_URL plus key"]
```

A pasted link is tried first (`opensAsPhoto`): a web page is refused with a message. A saved photo that no longer opens is
marked in the product form (`PhotoTile`).
