# Store features

Extras the seller shows or hides on `/shop/settings/features`. A switch saves at once. Now: the round WhatsApp icon.

```mermaid
flowchart TD
  A[/shop/settings/features: FeatureList/] -- switch --> B[useStoreSave: PATCH /api/store showWhatsapp]
  M[AI agent: update_store show_whatsapp] --> C
  B --> C[updateStore: requireAccess, updateStoreSchema]
  C -- no plan --> C1[402, the switch stays as it was]
  C --> D[(stores.showWhatsapp, true when never set)]
  D --> E[clearStoreCache]
  E --> F{Store layout: showWhatsapp?}
  F -- yes --> G[WhatsappButton on every page]
  F -- no --> H[No icon. The number stays in the menu and the footer]
```
