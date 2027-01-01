# Store orders: placing an order, status changes and cancel (store builder v1)

A customer places a cash-on-delivery order on a store; the server checks, prices and reserves stock, then the owner is notified.

```mermaid
flowchart TD
  C["Customer submits checkout form"] --> R["POST /api/public/stores/slug/orders"]
  R --> V{"Fields valid? 1-20 lines, qty 1-10, phone, size, a governorate the store delivers to when prices depend on it"}
  V -- no --> E400["400 invalid_request, nothing saved"]
  V -- yes --> H{"Honeypot filled?"}
  H -- yes --> D200["Silent drop, nothing saved"]
  H -- no --> Q{"Same requestId already saved for this store?"}
  Q -- yes --> OLD["Return the first order again, no new order"]
  Q -- no --> RL{"Under 5 orders per visitor per hour per store?"}
  RL -- no --> E429["429 rate_limited, nothing saved"]
  RL -- yes --> P["Prices and stock read from the database, delivery from the store (shipping.md)"]
  P --> PC{"expectedTotal equals server total?"}
  PC -- no --> E409P["409 price_changed, nothing saved"]
  PC -- yes --> RS["reserveStock: atomic update per product"]
  RS --> OS{"Every item reserved?"}
  OS -- no --> PB["Put back items already reserved"]
  PB --> E409S["409 out_of_stock with product ids"]
  OS -- yes --> SV["Save order with copied names and unit prices"]
  SV --> N["Notify owner; a failure is logged and does not fail the order"]
  N --> ST["201 with order number, total, currency. Owner later changes status: PATCH /api/orders/orderId"]
  ST --> SM{"Move allowed? new, confirmed, shipped, delivered, cancelled"}
  SM -- no --> E409I["409 invalid_status"]
  SM -- yes --> CA{"Moving to cancelled?"}
  CA -- yes --> PUT["Put stock back, exactly once"]
  CA -- no --> DONE["Status saved"]
  PUT --> DONE
```
