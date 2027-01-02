# Project Status

Last updated: 2027-01-01 · Branch: `claude/zen-newton-3e1nec`

## Start here (new session)

Read `AGENTS.md`, `CODE_RULES.md`, then the docs your task touches:
`docs/PRD.md`, `docs/store/` (SRS, test plan, release checklist), `docs/i18n-plan.md`, `docs/auth-billing-plan.md`.

## BOCHKE store builder (current work)

| Milestone | What | State |
|---|---|---|
| M0 | PRD, SRS, test plan, release checklist, flows, logo and name | done |
| M1 | Stores, products, orders, stock, access rules | done |
| M2 | Storefront: 23 looks (and 7 retired, see M13), 46 niches (plus "other") with sample photos and texts, cart, checkout, cached pages, subdomains | done |
| M3 | Mobile dashboard at `/shop` | done |
| M4 | Hosting, stores domain, S3, email | Docker setup and Resend are ready (`docs/deploy.md`, `docs/flows/emails.md`); pushes to `main` send the image to Docker Hub; R2 upload was tried with the real bucket; the server and https are with the owner |
| M5 | AI text and photos for stores | not started |
| M7 | Sellers connect their own AI agent (MCP), with a guide page: `docs/store/MCP-PLAN.md` | done; not tried from the real Claude or ChatGPT apps |
| M8 | Store design by AI agent, SEO, pixels: `docs/store/DESIGN-MARKETING-PLAN.md` | in progress |
| M9 | Customize page, approved from pictures by the owner (2026-12-31): the store fills the screen; Logo, Colours, Letters, First screen, Page parts; now and new side by side before publishing (`docs/flows/designs.md`) | done; not tried on a real iPhone; the new Arabic texts need a native check |
| M10 | First live test (owner, 2026-12-31): password reset, clear visitor limits, store not open yet, photo link check, Arabic addresses, faster dashboard, real look pictures, `docs/nginx.conf` | done in code; the server needs the new image, the full `.env` and the nginx file |
| M6 | Remove the website builder | done |
| M11 | New admin area, approved from pictures by the owner (2026-12-31): bottom menu on phones, Home with what needs the admin, Stores, closing a store, messages to sellers (`docs/flows/admin.md`) | done; not tried on a real iPhone; the new Arabic texts need a native check |
| M12 | Safer delete, smaller product photo on large screens, photo upload fixes, and more agent tools: photos from links, logo, 50 products at once, small design changes, order search, sales summary (`docs/flows/ai-agents.md`) | done in code; photo upload on the live server and the new tools in the real Claude and ChatGPT apps are unverified; the new Arabic texts need a native check |
| M13 | New store designs, part 1, approved from pictures by the owner (2027-01-01): 10 new looks with 10 new first screens and 7 new product lists; the 7 looks with a first screen cut in two are no longer offered, stores that have them keep them (`docs/flows/designs.md`) | done; the 20 older looks are unchanged pixel by pixel; tried with photos made dark, tilted and soft on purpose, not with photos of real sellers; not tried on a real iPhone; the new Arabic texts need a native check |
| M14 | The ordering help and the footer can be changed on the Customize page (`docs/flows/designs.md`) | done; not tried on a real iPhone; agents change them with `update_page_end`; the new Arabic texts need a native check |
| M15 | Faster pages, approved by the owner from a speed report (2027-01-01): store photos in the size the screen needs, no hidden photos on phones, fewer fonts, no zod in the store's browser code, photos in the dashboard load on scroll, taps on the Customize page show at once, HTTP/2 in `docs/nginx.conf` (`docs/flows/storefront.md`) | done in code; measured on a slow line made by software, not on the live server or a real phone; the server needs the new image and the new nginx file |
| M16 | The three looks that fit a store best, on My store and for agents (`suggest_looks`, `docs/flows/designs.md`) | done; the plain background check was tuned on 137 stock photos, not on photos of real sellers; the new Arabic texts need a native check |
| M17 | Improvement plan, approved from pictures by the owner (2027-01-01): AI agent button and connect page, Customize with a Page and a Style list, top line and WhatsApp words, more styles, Shipping with a price for each governorate (`docs/flows/ai-agents.md`, `designs.md`, `store-features.md`, `shipping.md`) | done; not tried on a real phone or with a real Claude or ChatGPT account; the new Arabic texts need a native check |
| M18 | Customize works in the browser, asked for by the owner (2027-01-01): a change shows at once, unpublished work is kept in the browser, and only Publish sends it (`docs/flows/designs.md`) | done; not tried on a real phone; the new Arabic texts need a native check |
| M19 | Plan approved from pictures by the owner (2027-01-02), in 7 steps. 1: faster dashboard, the menus stay in place and each page has its own loading shape (`docs/flows/shop-dashboard.md`). 4: categories with their own pages (`docs/flows/categories.md`). 5: store pages and a new menu for customers (`docs/flows/store-pages.md`). 7: agent tools for categories and store pages (`docs/flows/ai-agents.md`) | all 7 steps are done; measured on a slow line made by software, not on the live server |
| - | Themes page in the store menu: every look with the seller's own store in it, review on the whole screen in a new tab, use and go back (`docs/flows/designs.md`) | done; tried in a browser on a computer and a phone size, in both languages; not on the live server; the new Arabic texts need a native check |
| - | My store on phones is a list with Customize first, the main bottom menu stays; on wide screens Customize is in the main menu; the search page is called SEO (`docs/flows/shop-dashboard.md`) | done; tried in a browser on a computer and a phone size, in both languages; the new Arabic texts need a native check |
| - | The gold AI agent link, and its page with the link to copy and the steps for Claude and ChatGPT on a computer and a phone (`docs/flows/ai-agents.md`) | done; the steps come from the help pages of the two apps and were not tried in real accounts; the new Arabic texts need a native check |

What is tested and what is not: `docs/store/TEST-PLAN.md`.

## Also done, shared by the store builder

Accounts (better-auth), Polar billing and Egyptian wallet payments, notifications and email outbox, feedback,
activity log, isolated admin area, photo uploads to Cloudflare R2 or S3 (photos are made smaller in the browser first), English and Arabic UI.

## Landing pages and agent checks

- Landing pages (`docs/flows/landing-pages.md`): six templates, six themes, up to five pages for a seller, linked to the store or on
  their own, orders in the same list. From the dashboard and through eight agent tools. Left for later: "buy 2, pay less" offers.
- Every agent change is listed for the seller and the owner. A test fails when an agent tool has no check.
- GitHub runs every check on each push, and publishes an image only when all pass. `npm run check:agents` checks a running site.

## What M6 left behind

- The database collections of the website builder (`sites`, `inquiries`, `projects`, credits) were not dropped.
- The removed code and plans are in git history before the M6 commit.

## Next, in order

1. M4 release: hosting, stores domain, S3 (`docs/store/RELEASE-CHECKLIST.md`)
2. M5 AI text and photos for stores
3. Later: Paymob gateway (`docs/owner-system-plan.md`)

## Open decisions (owner)

- `docs/PRD.md` §8.
- Review the Arabic in `src/messages/ar.json`. It was written by an AI agent.

## Working notes

- Checks: `npm run lint`, `npx tsc --noEmit`, `npx tsc -p tsconfig.generator.json --noEmit`,
  `npm run check:messages`, `npm run build`, `npm test`, `npm run test:api` (after build; uses port 3100 and a `_test` DB).
- Delegation used the OpenCode lane `saas` (local machine only; config in `~/.config/delegate-skills/`).
- Photo bucket CORS (U1): allow `PUT` from the app origin (`NEXT_PUBLIC_APP_URL`) with header `Content-Type`.
- `.env` is not in git. Copy `.env.example` and fill in the values on a new machine.
