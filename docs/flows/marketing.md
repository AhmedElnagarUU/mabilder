# Search and ads (SEO and pixels)

Two pages inside My store: `/shop/settings/seo`, and `/shop/settings/pixels`, where each platform opens in a side panel and
is saved on its own.
On wide screens they are listed under My store in the side menu. On phones the page My store lists them, and each page
has a way back to it (`docs/flows/shop-dashboard.md`).

The seller sets how the store shows in search engines and which advertising platforms count its visits and orders.

```mermaid
flowchart TD
    T[My store: SidebarNav, StoreOverview] --> A[/shop/settings/seo: SeoForm]
    T --> A1[/shop/settings/pixels: PixelList]
    A --> B[readSeoDraft: seoSchema]
    A1 -- press a platform --> A3[SidePanel: PixelSettings]
    A3 -- disconnect --> C
    A3 --> B2[readPixelId]
    B -- bad value --> B1[Field error, nothing sent]
    B2 -- bad value --> B1
    B -- changed seo fields --> C[useStoreSave: PATCH /api/store]
    B2 -- one id --> C
    A2[AI agent: update_seo, update_pixels] --> D
    C --> D[updateStore: requireAccess, updateStoreSchema]
    D -- invalid id --> D1[400 invalid_request]
    D -- no plan / no store --> D2[402 / 404]
    D --> E[updateStoreRecord: dotted $set on seo.* and pixels.*]
    E --> F[(MongoDB stores)]
    E --> G[clearStoreCache]
    G --> H[loadStorefront: cached public store]
    H --> I[Store pages: pageMetadata, JsonLd]
    H --> J["/sitemap.xml, /robots.txt (proxy.ts on store hosts)"]
    J -- unpublished --> J1[404]
    H -- a pixel is set --> K[Pixels in store layout: installPixels]
    K --> L[pixelSnippets: ids checked again]
    M[ViewProduct, BuyBox, Checkout] --> N[track event]
    N --> O[platformCalls]
    K --> O
    O --> P[Meta, TikTok, Snapchat, GA4, Clarity]
    O -- script blocked --> Q[Calls stay queued, store keeps working]
```

Page views on in-app navigation: Meta and Snapchat are told by the store; TikTok, GA4 and Clarity follow the
address changes themselves. A purchase is sent once per order, with `<storeId>-<orderNumber>` as its event id.

The product form's "Search engines" part saves `seoTitle` and `seoDescription` with the product
(`PUT /api/products/[productId]`); an update that leaves them out keeps the saved text.
