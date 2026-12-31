# Store design by AI agent, SEO and pixels: plan and contract

> **Changed after the owner's review:** the parts and names below (line, blocks, sticker, highlight, texture, `resolveLook`)
> were replaced by one calmer, photo-first engine with 20 ready looks. The current truth is `src/features/stores/design.ts`,
> `docs/flows/storefront.md` and `docs/flows/designs.md`. The rest of this plan (SEO, pixels, agent flow) still holds.

Owner request 2026-12-31: a seller can freely restyle their store through their AI agent, stores must stand out and never
look like generic AI pages, so the agent must follow our flow. Stores also need SEO and advertising pixels.

## Decisions

1. **Free choice from our parts, never code.** The agent sends a `StoreDesign` (`stores/design.ts`): 4 colours, 13 font
   pairs, 5 headers, 9 heroes, 6 cards, 7 grids, corners, lines, spacing, texture, photo shape and up to 8 ordered
   sections with the seller's own text and photos. No CSS, HTML or scripts: they break on phones, in Arabic and at
   checkout, and are a security risk on our domain.
2. **The flow cannot be skipped.** A design reaches the store only through: guide → draft (checked by the server) →
   preview seen by the seller → apply. There is no tool that sets a design directly.
3. **The server checks quality**, not only the prompt: readable colours, generic looks, worn-out phrases, too close to
   another store, choices that don't fit the products.
4. **Undo always works.** Applying a design keeps the old look as a draft.
5. **No Google Tag Manager in v1.** It lets a seller run any script. Without a stores domain, stores share the address
   of the dashboard, so that script could act as other sellers. Fixed pixels with checked ids only.

## Data

`stores` gets: `design: StoreDesign | null`, `seo: StoreSeo`, `pixels: StorePixels` (defaults null / `emptySeo` / `noPixels`; old
documents read as defaults). `products` gets `seoTitle` (max 70) and `seoDescription` (max 170), both default "".
`PublicStore` includes design, seo and pixels. `design` is NOT part of `updateStoreSchema`; `seo` and `pixels` are, and
are merged field by field. Saving `style` through `updateStore` sets `design` to null (the seller went back to a ready style).

## Part A: the store draws any design (`src/features/storefront/`)

- `resolveLook(store)`: with a design, uses its parts; without, the ready style's parts. **Stores without a design must look exactly as today.**
- Existing kits give the parts `line/editorial/caption/staggered` (atelier), `pill/blocks/sticker/color-blocks` (pop),
  `centered/cinema/boxed/spotlight` (noir). The rest are new. Every header, hero, card and grid works with every
  colour, font, corner, line and spacing choice, with and without a cover photo, with 1, 2, 3 and 20 products, en and ar, 360-1440 px.
- `colors.ts`: `designColors(palette)` derives surface, muted, line, on-accent, on-highlight, accent-text, error; all readable
  (4.5:1). No fixed colours in parts (pop's yellow, lilac, mint and pink become tints of the palette when a design is used).
- Fonts: `styles/fonts.ts`, each pair Latin display + body + Arabic, `preload: false`, only used files download.
- Preview: `/preview/[token]` (home) and `/preview/[token]/p/[productId]`: the store with a draft's design, also when unpublished. Dynamic,
  noindex, no pixels, a thin bar "Preview", links stay inside the preview, no cart or checkout.
- No layout may need JavaScript. Motion only as CSS and only with `prefers-reduced-motion: no-preference`.

## Part B: the flow (`src/features/designs/`)

`design_drafts`: storeId, token (32 random bytes, base64url), idea, design, headline, tagline, coverUrl, warnings, createdAt,
expiresAt (30 days, TTL). Newest 12 per store are kept.

- `checks.ts` (pure): `checkDesign({ design, headline, tagline, coverUrl, products, otherDesigns }) → { mustFix: Issue[], warnings: Issue[] }`,
  `Issue = { code, path, message }`, message tells the agent how to fix it.
  - must fix: ink on background under 7:1; accent or highlight hard to tell from the background (under 1.5:1); accent and
    highlight almost the same; a hero that needs a photo without one (`cinema`, `split`, `frame` need a cover; `collage` needs 3
    product photos; `product` needs a product); `categories` with under 2 categories; unknown productId; `mosaic`/`rail` with under 4 products;
    worn-out phrases in any text (en and ar list); claims we can't know (numbers of customers, "#1", "best", ratings, awards, "free returns", discounts);
    more than one exclamation mark or any emoji; all sections of the design empty of the seller's words when 4+ sections are used.
  - generic look (must fix): the well-known AI looks: indigo/violet accent (hue 235-290) on white or near-black; cream background
    with a serif pair and a terracotta/brown accent; near-black with acid green or gold and one serif; same corner+card+grid as a ready style with only colours changed.
  - too close (must fix): same hero, cards, grid and fonts as another store's design, or 6+ equal choices with accents under 25 degrees apart.
  - warnings: 3+ textures/shapes at once (loud), long headline (over 45 characters), no photo anywhere outside products.
- `guide.ts`: the answer of `get_design_guide`: the steps below, what every option looks like and what it suits, the rules, the seller's facts
  (category, language, products with photos count, categories, current look, cover) and looks that other stores already use often.
- `service.ts`: `getDesignGuide(ownerId)`, `saveDraft(ownerId, body)`, `listDrafts(ownerId)`, `applyDraft(ownerId, draftId)`, `deleteDraft(ownerId, draftId)`,
  `getPreview(token)`. Saving and applying need an active plan (`requireAccess`). Apply runs the checks again,
  saves the current look as a draft "Before: <name>", sets design, headline, tagline, coverUrl, clears the store cache.
- API: `GET /api/designs`, `POST /api/designs/[draftId]/apply`, `DELETE /api/designs/[draftId]`.
- Screen: `/shop/designs` (linked from My store): drafts with name, idea, date, "See it" (preview), "Use this design", delete; how to make one with an AI
  agent (link to `/shop/agents`). In My store, while a design is used, the style and colour pickers are replaced by its name and "Go back to a ready style".
- MCP tools: `get_design_guide` (read-only), `save_design_draft`, `list_design_drafts` (read-only), `apply_design`.

The steps the guide gives the agent:
1. Ask the seller 3-5 short questions: who buys, how the shop should feel in their own words, a real place, thing or memory behind the shop, what they dislike, which photos they have.
2. Write one idea in a sentence, from something true about THIS shop. Every choice must follow from it. "Modern and clean" is not an idea.
3. Make 2 or 3 drafts that differ in hero, grid, fonts and colours, not only in colour. Fix what the check returns.
4. Give the seller the preview links and ask which one, and what to change. Look at the preview yourself if you can open pages.
5. Apply only after the seller chose.

## Part C: SEO and pixels

- Metadata: title, description, share image from `seo`, else from the store's own data; product `seoTitle`/`seoDescription`; twitter card; canonical; Google
  verification tag; `cart` noindex. JSON-LD: home `Store`-type organization + `WebSite`; product `Product` + `Offer` (price, currency,
  availability) and `BreadcrumbList`. `<` is escaped. Never ratings or reviews.
- `sitemap.xml` and `robots.txt`: per store (`/store/[slug]/sitemap.xml`, and on a store address `/sitemap.xml`, `/robots.txt` through `proxy.ts`); for the app: landing, guide,
  and the stores when no stores domain is set. Dashboard, admin, api, preview, connect are disallowed.
- Pixels: Meta, TikTok, Snapchat, GA4, Microsoft Clarity. Events: page view (also on in-app navigation, never twice), view product, add to cart,
  start checkout, purchase (once per order, order number as event id). Value in normal money and the currency. Never names, phones or addresses.
  Only on published store pages. A blocked or broken pixel never breaks the store.
- Screens: `/shop/settings/seo` and `/shop/settings/pixels` (in the My store menu): search title, description, share photo with a small preview of the Google result, verification code; a field per
  platform with where to find the id.
- MCP tools: `update_seo`, `update_pixels`; `get_store` returns both; product tools take `seo_title`, `seo_description`.

## Order

1. MCP server and screens (`MCP-PLAN.md`): review, commit.
2. A and C together. 3. B (needs A's preview). 4. Review with screenshots of at least 8 very different designs, fixes, guide page update, commit.
