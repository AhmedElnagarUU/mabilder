# Store designs

The seller changes the look by hand on `/shop/customize`, or their agent designs one: the server checks it, the seller sees it and only then is it used.

## Which look a store has

```mermaid
flowchart TD
  A[New store: seller picks what it sells] --> B[stylesFor: 4 looks that suit it, the first one chosen]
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
  A[The agent tool suggest_looks] --> B[getShowcase: number of products, photo of the first that can be bought]
  B --> C{No product and no main photo?}
  C -->|yes| C1[No suggestion: the looks of the niche]
  C -->|no| E[fetchPhoto: size only. The agent says if it saw a plain background]
  E --> F[bestStyles: points for the photos, the niche and many products]
  F --> G[3 looks, each with its reason]
  F -->|main photo under 1000 pixels| H[Message: it may look blurry]
  G --> I[The seller chooses, then update_store]
  T[Themes page] --> D[useSmallCover: measurePhoto in the browser]
  D --> H
```

- Only a suggestion: nothing changes by itself, and every other look can still be chosen.

## The Themes page

All offered looks on one page, `/shop/settings/themes`: first those for what the store sells, then the rest. Each shows an example store of its own (`stores/theme-examples.ts`).

```mermaid
flowchart TD
  A[Store menu: Themes, or My store: Change theme] --> B[ShopThemesPage: store]
  B -->|no store| B1[/shop/new/]
  B --> C[ThemesView: groupStyles, filters by themeTone]
  C --> D[Cards: ready pictures in public/looks]
  C --> E[In use now: /preview/theme.now.picture]
  C -->|Preview, in a new tab| F[/shop/settings/themes/STYLE: ThemeReview, the theme on the whole screen with ReviewBar/]
  F -->|Computer or Phone| F1[ThemeFrame: only the size changes, the page stays]
  F -->|Example, shown first| X[/preview/theme.STYLE.example-LOCALE: exampleStore, no sign-in and no seller data/]
  F -->|With my products| G[/preview/theme.STYLE: openPreview/]
  E --> H{Signed in?}
  G --> H
  H -->|no| H1[Not found]
  H -->|yes| I[previewTheme: own store, overlayDraft, products from the cache. Nothing is saved]
  C -->|Use| J[ConfirmDialog]
  F -->|Use this theme| J
  J --> K[POST /api/designs/theme: applyTheme]
  K -->|trial ended| K1[402 subscription_required]
  K -->|not an offered look| K2[400 invalid_request]
  K -->|already in use| K3[Nothing changes]
  K --> L[keepCurrentLook, setStoreDesign, clearStoreCache]
  L --> M[Themes page: Your store now uses it, with Go back]
  M -->|Go back| N[POST /api/designs/beforeId/apply: applyDraft]
```

- After a theme is used from its review, that tab goes to the Themes page (`themeUsedPath`). The first tab reads the store again when the seller comes back to it (`useFreshOnReturn`).
- A theme comes with its own colours: the main colour and a design of the seller are replaced, and come back with Go back or from `/shop/designs`.
- Words, photos, logo, page end, products and prices never change.
- Example photos and products never reach the store: a theme that is used takes the seller's own.
- The picture of the store in use is the same page made light: 4 products, no footer, and no scripts (`sandbox`).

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
  J[/shop/settings/themes: Use a theme/] --> K[applyTheme: design replaced, kept as an earlier look]
```

## By hand: the Customize page

```mermaid
flowchart TD
  A[/shop/customize: openCustomize/] -->|no store| A1[/shop/new/]
  A --> B{startWork: unpublished work in this browser?}
  B -->|yes, begun from the look the store has now| B1[It comes back, with Start again]
  B -->|yes, but the store got another look since| B3[OtherLook asks: continue my work, or start from the new look]
  B -->|no| B2[startContent: what the store shows now]
  B1 --> C[CustomizeEditor: the store in a frame, with a Page list and a Style list]
  B2 --> C
  B3 --> C
  C --> T{Tap a row of a list, or a pencil button on the store}
  T --> T1[PreviewSync tells which part was tapped; screenOf opens its settings]
  T --> S[Style: Theme opens the Themes page, Colours, Letters]
  T --> M[Store menu: PreviewSync opens the menu; layouts of the top of the store]
  T --> K[Main photo, Categories, Products: StyleChoice shows 3 pictures, See all shows the rest]
  T1 --> C
  T --> L[Logo: prepareLogo cuts empty edges, keeps it see-through, measures its colour]
  L -->|hard to see| L1[Offers a background behind it]
  T --> P[A part of the page: move, switch off, remove, add a ready part from buildStarters]
  T --> Q[Ordering help or Bottom of the page: own words, lines on or off, footer colour, address, hours, social names]
  Q -->|a social name that is no link| Q1[Message under it; the store leaves it out]
  P -->|something is empty| P1[The preview shows the ready words, Publish opens that part]
  C -->|colours hard to read| C1[Message, preview stays as it was, Publish opens Colours]
  C --> D[writeWork: each change is kept in this browser, one copy for each store]
  C --> F[usePreview: postMessage to the frame with the new content]
  F --> F1[LiveStore at /preview/customize draws the store in the browser with the parts of the real store, no request]
  F1 --> C
  C --> G[Publish: the store now next to the new one]
  G -->|example words left in an offer| P1
  G --> H[Yes: POST /api/designs/custom, the only time the work goes to the server]
  H -->|trial ended| H1[402 subscription_required, also told when the page opens]
  H -->|checkOwnDesign finds a problem| H2[422 design_rejected, the work stays in the browser]
  H --> I[publishCustomize, applyDraft: earlier look kept if the look changed, setStoreDesign with the logo and page end, clearStoreCache]
```

- `screen.ts` says which settings are open and which part of the store they belong to. The pencil buttons show only while no part is open.
- Lists that look alike on a phone are not offered (`offeredGrids`); a store that has one keeps it.
- Unpublished work is only in the browser it was made in. Photos and logos are files, so they are uploaded when they are chosen; their place in the design waits for Publish.
- The parts of the store take their words from `useTranslations`, so the server draws them for customers and the browser draws them here.
- Work that an older version kept on the server is used once, while this browser has no copy of its own.
- A part that is switched off stays in the design with `hidden: true`; the store does not draw it. Products cannot be switched off.
- The logo is a field of the store, not of a design: only the work on this page carries one, so other designs and earlier looks never change it.
- The ordering help and the footer (`stores/ending.ts`) are fields of the store in the same way: a new look or an agent's design never changes them. Empty words show the ready ones, so older stores look as before.
- The top line and the WhatsApp links (menu, footer) are part of the same `ending`: words of the seller, the ready ones, or hidden. Endings saved earlier get the ready ones by schema defaults.
- The real delivery price is always in the delivery line: the seller can only add words to it or switch the line off.
- A square logo is the browser icon; for a long one the first letter of the name is drawn (`storeIcon`).
