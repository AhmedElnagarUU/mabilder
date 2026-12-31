# Store designs

The seller changes the look by hand on `/shop/customize`, or their agent designs one: the server checks it; the seller sees it and only then is it used.

## From question to preview

```mermaid
flowchart TD
  A[Seller: redesign my store] --> B[MCP get_design_guide: getDesignGuide]
  B -->|no store| B1[Refusal: create_store first]
  B --> C[Guide, shop facts and guide_code]
  C --> D[Agent asks the seller, writes one idea]
  D --> E[MCP save_design_draft: saveDraft]
  E -->|trial ended| E1[Refusal: subscribe]
  E -->|wrong or missing guide_code| E2[Refusal: call the guide]
  E --> F{checkDesign}
  F -->|must fix| F1[Refusal listing everything]
  F1 --> D
  F -->|ok| G[(design_drafts: newest 12, 30 days)]
  G --> H[preview_url and warnings]
  H --> I[Seller opens /preview/token: getPreview, overlayDraft]
```

## Using, undoing, deleting

```mermaid
flowchart TD
  A[MCP apply_design with seller_approved] --> C[applyDraft]
  B[/shop/designs: Use this design/] --> B1[POST /api/designs/draftId/apply] --> C
  C -->|trial ended| C1[402 subscription_required]
  C -->|not the owner's draft| C2[404 draft_not_found]
  C -->|already in use| C3[Nothing changes]
  C -->|agent draft no longer fits| C4[422 design_rejected]
  C --> D[keepLook: current look saved as Before draft]
  D --> E[setStoreDesign, clearStoreCache]
  E --> F[Store shows the new look]
  F --> G[Undo: apply the Before draft, never checked]
  G --> C
  H[/shop/designs: Delete/] --> I[DELETE /api/designs/draftId: deleteDraft]
  J[My store: Go back to a ready style] --> K[PATCH /api/store with style: design removed]
```

## By hand: the Customize page

```mermaid
flowchart TD
  A[/shop/customize: openCustomize/] -->|no store| A1[/shop/new/]
  A --> B{Working draft started from the look the store has now?}
  B -->|yes| B1[Unfinished changes come back]
  B -->|no| B2[startContent: what the store shows now]
  B1 --> C[CustomizeForm: look, colours, letters, layout, sections, words]
  B2 --> C
  C -->|colours hard to read| C1[Message, preview stays as it was]
  C -->|section not filled in| C2[Marked in red, left out of the preview, button off]
  C --> D[useWorkingDraft: PUT /api/designs/custom after a short pause]
  D -->|trial ended| D1[402 subscription_required]
  D -->|checkOwnDesign finds a problem| D2[422 design_rejected]
  D --> E[(design_drafts: one unlisted working draft per store)]
  E --> F[postMessage to the preview: PreviewSync refreshes in place]
  F --> C
  C --> G[Use on my store: save, then POST /api/designs/draftId/apply]
  G --> H[applyDraft: earlier look kept, setStoreDesign, clearStoreCache]
```
