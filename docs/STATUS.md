# Project Status

Last updated: 2026-12-31 · Branch: `claude/zen-newton-3e1nec`

## Start here (new session)

Read `AGENTS.md`, `CODE_RULES.md`, then the docs your task touches:
`docs/PRD.md`, `docs/store/` (SRS, test plan, release checklist), and for the old website builder `docs/PRD-websites-v1.md`, `docs/block-system-plan.md`, `docs/i18n-plan.md`, `docs/auth-billing-plan.md`.

## BOCHKE store builder (current work)

| Milestone | What | State |
|---|---|---|
| M0 | PRD, SRS, test plan, release checklist, flows, logo and name | done |
| M1 | Stores, products, orders, stock, access rules | done |
| M2 | Storefront: 3 looks, cart, checkout, cached pages, subdomains | done |
| M3 | Mobile dashboard at `/shop` | done |
| M4 | Hosting, stores domain, S3, email | needs the owner's accounts |
| M5 | AI text and photos for stores | not started |
| M6 | Remove the website builder | waits for the owner: are there real customers on it? |

What is tested and what is not: `docs/store/TEST-PLAN.md`.

## Done (website builder)

| Milestone | What | Commit |
|---|---|---|
| Cleanup | Stale docs and build output removed, Agenvo source moved to `theme-sources/agenvo/`, old DB sites deleted | `6252c42` |
| M1 | Block catalog (18 blocks, fixtures, `needs` rules) + two-language `SiteContent` schema, `npm run check:blocks` | `7a133d1` |
| A1 + D1 | better-auth email/password, one site per account (`ownerId` unique, 409), owner checks on site APIs + preview, dashboard shows user name | (this commit) |
| M2 | Agenvo theme (18 blocks, `data-block` roots, RTL, `headExtra` hook) + `render-site.ts` + `npm run check:theme` | (this commit) |
| M3 | `buildFacts(brief, projects)` + rules-only composition (About/Projects need a fact block), `npm run check:composition` | (this commit) |
| Q1 | System tests: `npm test` (pipeline, 13) + `npm run test:api` (HTTP on :3100, `_test` DB, AI disabled, 6) | (this commit) |
| M4 | Live pipeline on blocks (compose → save → renderSite), old templates/editor deleted, edit page shows upgrade notice, +4 API tests | (this commit) |
| M5 | AI copy per block: strict per-block output schema, contract tests (no AI), pre-flight, spend guard (abort + call budget), diagnostics, `rewriteBlocks` for C1; old content reads as draft | (this commit) |
| E1 | Block editor: Structure mode (sections, devices, collapsible panels) + Content mode (one section, inline edit) | `0afd328` |
| M6 | Pexels stock photos for empty image slots + credits | `e61bd33` |
| I1 | App UI in English and Arabic (next-intl, `/en` + `/ar`, RTL, switcher, API error codes), `npm run check:messages` | `cd8392e` |
| F1 | Bigger dashboard and editor text | `e91a0b8` |
| X1 | Activity tracking + customer "Recent activity" | `9be2538` |
| X2 | Notifications: in-app bell, email outbox with provider interface, cron dispatch | `c6f078b` |
| X3 | Isolated admin area (env login, 5-hour session), overview, users, activate/deactivate | `94e4ca7` |
| P1 | Projects manager (dashboard CRUD, reorder, show on home, facts refresh without AI) | `fac2241` |
| T1 | Tracking pixels (Meta, GA4, TikTok, Snapchat, Clarity) | `fac2241` |
| S1 | SEO page (per-page titles/descriptions, Google preview) | `fac2241` |
| B1 | Polar billing: trial, checkout, portal, signed webhook, 402 when expired | `fac2241` |
| D2 | Dashboard: active sidebar item, website health cards | `accfc57` |
| X4 | Feedback: customer dialog, admin inbox, reply | `56fd00b` |
| B2 | Egyptian wallet payments with admin approval, manual plan change, payment settings | `56fd00b` |
| U1 | S3 image uploads from the browser (projects, editor) | `b75e6f2` |
| P2 | Projects v2: details, multi-photo upload, 4:3 cards, a page per project | `b34706d` |
| UI | SEO one page at a time with save prompt; Tracking connected list; gold Upgrade to Pro | `b2ecb5b`, `214694f` |
| L1 | Design registry: `block.design`, old `variant` read, `data-design`, site tokens, check:theme over all designs | `75676ae` |
| R1 | Professional first result: AI page SEO per locale, business-matched photo searches | `913d23b` |
| W1 | Quote requests + spam checks, WhatsApp button, dashboard Inbox, admin request counts | `39a4dd3` |
| W2 | Site-visit requests, Ask about this project | `972da26` |
| W3 | Reviews with owner approval, shown as testimonials | `8b549b3` |

## Next, in order

1. **L2** editor Change design, then **L3** site style, then **L4** first template from `templates/` (`docs/block-library-plan.md`)
2. Public publishing (needed so real visitors reach forms, `docs/site-functions-plan.md`)
3. Later: real email provider, Paymob gateway (`docs/owner-system-plan.md`)

## Current state of the app

- The landing page, dashboard and wizard work in both languages. They still use the **old** fixed
  Agenvo content model, because the block system isn't wired in until M4.
- The editor (`/[locale]/edit/[siteId]`) works but its text is English only, until M7.
- From M4 until M7 the editor will be broken. This is expected.

## Open decisions (owner)

- After the trial ends without payment: should **preview** stay available, or be locked too?
  (The current plan keeps preview and locks editing + AI.)
- Browser check still needed: P2 form/photos, SEO + Tracking screens, Inbox, quote/visit/review forms, WhatsApp button, RTL.
- Review the Arabic in `src/messages/ar.json`. It was written by an AI agent (incl. new `auth.*` keys) and `site-creation/composition/labels.ts` (generated-site labels).
- Composition drops projects without an image and awards without a year (catalog needs them). P1/M6 must give projects an image (customer photo or Pexels).
- Seed now needs a user id: `npm run seed:site -- <userId>`. One old site without `ownerId` remains in the DB (unreachable; safe to delete).

## Working notes

- Checks: `npm run lint`, `npx tsc --noEmit`, `npx tsc -p tsconfig.generator.json --noEmit`,
  `npm run check:blocks`, `npm run check:messages`, `npm run check:theme`, `npm run check:composition`, `npm run build`, `npm test`, `npm run test:api` (after build; uses port 3100 and a `_test` DB; never calls AI).
- Delegation used the OpenCode lane `saas` (local machine only; config in `~/.config/delegate-skills/`).
- S3 bucket CORS (U1): allow `PUT` from the app origin (`NEXT_PUBLIC_APP_URL`) with header `Content-Type`.
- `.env` is not in git. Copy `.env.example` and fill in the values on a new machine.
