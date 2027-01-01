# Store features

Extras the seller shows or hides on `/shop/settings/features`. A switch saves at once. Now: the round WhatsApp icon and the top line.

```mermaid
flowchart TD
  A[/shop/settings/features: FeatureList/] -- switch --> B[useStoreSave: PATCH /api/store showWhatsapp or showTopLine]
  M[AI agent: update_store show_whatsapp] --> C
  B --> C[updateStore: requireAccess, updateStoreSchema]
  C -- no plan --> C1[402, the switch stays as it was]
  C --> D[(stores.showWhatsapp, true when never set; stores.ending.top.hidden)]
  D --> E[clearStoreCache]
  E --> F{Store layout: showWhatsapp?}
  F -- yes --> G[WhatsappButton on every page]
  F -- no --> H[No icon. The links in the menu and the footer have their own switches]
  E --> I{Store header: ending.top.hidden?}
  I -- no --> J[The line: the words of the seller, or the delivery price]
  I -- yes --> K[No line]
```

The words of the top line, and the WhatsApp links in the menu and at the bottom of the page, are changed in Customize (`docs/flows/designs.md`) or by an agent with `update_page_end`. WhatsApp on the thank-you and empty pages always stays: customers need it there.
