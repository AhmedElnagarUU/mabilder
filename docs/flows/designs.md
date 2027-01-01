# Store designs

The seller changes the look by hand on `/shop/customize`, or their agent designs one: the server checks it, the seller sees it and only then is it used.

## Which look a store has

```mermaid
flowchart TD
  A[Seller picks what the store sells] --> B[stylesFor: 4 looks that suit it, the first one chosen]
  B --> C{Show all looks?}
  C -->|yes| D[offeredStyles: every look but the retired ones]
  C -->|no| E[The 4, and the look in use]
  D --> F[store.style]
  E --> F
  F --> G{Own design?}
  G -->|yes| H[design]
  G -->|no| I[readyDesigns of the style, read at every build of the page]
  H --> J[designOf: first screen, product list, letters, colours]
  I --> J
  J --> K{First screen shows one product?}
  K -->|a product can be bought| L[heroProduct]
  K -->|none| M[Words and the wide photo instead]
```

- Open stores read `readyDesigns` live. Never change a ready look: add a new one and retire the old one (`retiredStyles`, `retiredHeroes`).
- Retired looks and first screens keep working for the stores that have them; a new design by an agent with one is refused (`retired_hero`).
- The box in the `list` products is ticked when the product is in the customer's cart; it is not a control.

## The three best looks

```mermaid
flowchart TD
  A[My store, or the agent tool suggest_looks] --> B[getShowcase: number of products, photo of the first that can be bought]
  B --> C{No product and no main photo?}
  C -->|yes| C1[No suggestion: the looks of the niche]
  C -->|no, in the browser| D[measurePhoto: size, and hasPlainBackground from a 64 pixel copy]
  C -->|no, for an agent| E[fetchPhoto: size only. The agent says if it saw a plain background]
  D --> F[bestStyles: points for the photos, the niche and many products]
  E --> F
  F --> G[3 looks, each with its reason]
  F -->|main photo under 1000 pixels| H[Message: it may look blurry]
  G --> I[Seller picks one and saves: PATCH /api/store]
```

- Only a suggestion: nothing changes by itself, and every other look can still be chosen.
- A photo on another site can be measured but not read, so its background stays unknown and nothing is said about it.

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

## A small change by the agent

```mermaid
flowchart TD
  A[Seller: make the button green] --> B[MCP get_design: getCurrentDesign, the look the store has now]
  B --> C[MCP change_design: saveSmallChange]
  C -->|trial ended| C1[Refusal: subscribe]
  C -->|more than 3 parts| C2[Refusal: use get_design_guide]
  C --> D[applyChange: only the sent parts change]
  D --> E{checkDesign: a problem the look did not have before?}
  E -->|yes| E1[Refusal listing it]
  E -->|no| F[(design_drafts)]
  F --> G[preview_url, then apply_design after the seller says yes]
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
  A --> B{Working draft started from the look, logo and page end the store has now?}
  B -->|yes| B1[Unfinished changes come back, with Start again]
  B -->|no| B2[startContent: what the store shows now]
  B1 --> C[CustomizeEditor: the store in a frame and five tools]
  B2 --> C
  C --> T{Tap on a tool, or on a part of the store}
  T --> T1[PreviewSync tells which part was tapped]
  T1 --> C
  T --> L[Logo: prepareLogo cuts empty edges, keeps it see-through, measures its colour]
  L -->|hard to see| L1[Offers a background behind it]
  T --> P[Page parts: move, switch off, remove, add a ready part from buildStarters]
  T --> Q[Ordering help or Footer: own words, lines on or off, footer colour, address, hours, social names]
  Q -->|a social name that is no link| Q1[Message under it; the store leaves it out]
  P -->|something is empty| P1[The preview shows the ready words, Publish opens that part]
  C -->|colours hard to read| C1[Message, preview stays as it was, Publish opens Colours]
  C --> D[useWorkingDraft: PUT /api/designs/custom, at once after a tap or an undo, after a short pause while typing]
  D -->|trial ended| D1[402 subscription_required]
  D -->|checkOwnDesign finds a problem| D2[422 design_rejected]
  D --> E[(design_drafts: one unlisted working draft per store)]
  E --> F[postMessage to the frame: PreviewSync refreshes and outlines the part]
  F --> C
  C --> G[Publish: /preview/token.now next to /preview/token]
  G -->|example words left in an offer| P1
  G --> H[save, then POST /api/designs/draftId/apply]
  H --> I[applyDraft: earlier look kept if the look changed, setStoreDesign with the logo and page end, clearStoreCache]
```

- Saves go one at a time and in order (`save-queue.ts`). A change that is no longer the newest when its turn comes is not sent.
- A part that is switched off stays in the design with `hidden: true`; the store does not draw it. Products cannot be switched off.
- The logo is a field of the store, not of a design: only the working draft carries one, so other designs and earlier looks never change it.
- The ordering help and the footer (`stores/ending.ts`) are fields of the store in the same way: a new look or an agent's design never changes them. Empty words show the ready ones, so older stores look as before.
- The real delivery price is always in the delivery line: the seller can only add words to it or switch the line off.
- A square logo is the browser icon; for a long one the first letter of the name is drawn (`storeIcon`).
