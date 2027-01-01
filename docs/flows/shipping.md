# Shipping

Where a store delivers and what it costs, on `/shop/settings/shipping`. One price everywhere, or a price for each governorate of Egypt (only for a store in EGP). Rules: `src/features/stores/shipping.ts`, shared by the forms and the server (the checks of what is saved: `shipping-schema.ts`, kept out of the store's browser code).

```mermaid
flowchart TD
  A[/shop/settings/shipping: ShippingForm/] -- save --> B{readShippingDraft: prices are numbers, one governorate is on?}
  B -- no --> B1[The wrong lines are marked, nothing is sent]
  B -- yes --> C[PATCH /api/store deliveryFee, shipping]
  M[AI agent: update_store delivery_fee, shipping] --> C
  C --> D[(stores.deliveryFee, stores.shipping. null: one price, as before)]
  D --> E[clearStoreCache]
  E --> F{placesOf: a price for each governorate?}
  F -- no --> G[Order form: one price]
  F -- yes --> H[Order form: the customer chooses a governorate, only those that are on]
  H --> I[deliveryFor: the price of that place, or the price everywhere]
  G --> J{Products cost freeFrom or more?}
  I --> J
  J -- yes --> K[Free]
  J -- no --> L[The price, and the delivery time when it is set]
  K --> O[Order sent with expectedTotal. The server counts again: store-orders.md]
  L --> O
```

- The store form and the form of a landing page linked to the store work the same. A page of its own has one price.
- Before a place is chosen the store says "Delivery from" the lowest price (`deliverySummary`).
- The governorate is kept on the order and shown to the seller. Older orders have none.
