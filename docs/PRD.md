# Product Requirements: BOCHKE store builder

Owner decision 2026-12-31: the product is a **store builder**. The website builder had no real customers and
was removed (M6).
Technical spec: `docs/store/SRS.md` · Tests: `docs/store/TEST-PLAN.md` · Release: `docs/store/RELEASE-CHECKLIST.md`

Status legend: **[v1]** = first release · **[later]** = planned, not started

## 1. What it is

A shop owner makes an online store from a phone in a few minutes, and gets a result that looks
professionally designed. Customers order from the store and pay in cash on delivery.

## 2. Who it is for

- **First:** small fashion and beauty sellers in Egypt and the Gulf who sell through Instagram and WhatsApp.
- They work from a phone, have product photos, and have no designer or developer.
- Store customers also shop from a phone, in Arabic or English.

## 3. Principles

1. **Little work, strong result.** Ask only what we cannot guess. Everything else has a good default.
2. **Mobile first.** Every screen is designed at 390 px first. Desktop is the wider version.
3. **Choose, don't design.** Stores are built from ready components. The owner picks a style; AI and
   defaults choose and fill. AI never writes code.
4. **Never invent facts.** No fake reviews, prices, stock or discounts.
5. **One app.** Dashboard, stores, cart and checkout are the same Next.js app.

## 4. v1 scope

### 4.1 Create a store [v1]
1. Store name, what you sell, WhatsApp number, language, currency.
2. Pick a look: 4 that suit the chosen niche come first, 23 in all, previewed with the owner's own store name.
3. The store opens as a draft. Next step shown: "Add your first product".

Goal: under 2 minutes from sign-up to a draft store.

### 4.2 Dashboard with a bottom menu [v1]
Five icons: **Home · Orders · Add · Products · My store**. The add button is in the middle. On wide
screens the same five items move to the side.

- **Home:** what to do next, new orders, store link, publish.
- **Orders:** newest first, filter by status, call or WhatsApp the customer, change status.
- **Add / Products:** photos, name, price, old price, stock, sizes, category, description, show or hide.
- **Pages:** About us, Contact us, Delivery and returns, Questions and the seller's own pages, each hidden until the seller turns it on.
- **Categories:** name, photo, description, title and text for search engines, order, show or hide. A product has one or none.
- **My store:** name, text, main photo, style, colour, WhatsApp, link, publish or unpublish.
- **Shipping:** one delivery price, or a price for each governorate of Egypt (any can be off); free delivery from an amount; delivery time.

### 4.3 The store [v1]
- Home (main banner, categories, products), all products, a page for each category, pages with words, product page, cart, checkout, thank-you message.
- 23 ready looks that differ in type, colour, shape, banner and product layout, not only in colour.
- WhatsApp button. Arabic (right-to-left) or English, one language per store.
- Address: `name.<stores domain>`, or `/store/name` when no stores domain is configured.

### 4.4 Orders [v1]
- Cash on delivery. Name, phone, governorate (when the price depends on it), city, address, note.
- The server decides price and stock. The customer is told if a price changed or an item ran out.
- The owner gets a notification. Statuses: new, confirmed, shipped, delivered, cancelled.
  Cancelling puts the stock back.

### 4.5 Plans [v1]
The current 15-day trial and Pro plan stay. After the trial ends, editing is locked. The store stays
online and keeps receiving orders.

## 5. Later

| Item | Milestone |
|---|---|
| AI writes the store text and product descriptions from photos | M5 |
| Better photos: crop, clean background | M5 |
| Stock per size, colours, discount codes | later |
| Online card payment (each seller connects their own account) | later |
| Owner's own domain (Pro), two languages in one store | later |

## 6. Milestones

| ID | What | Status |
|---|---|---|
| M0 | Next.js security upgrade | done |
| M1 | Stores, products, orders: data, rules, API, tests | see `docs/STATUS.md` |
| M2 | The store: 23 looks, 46 niches, cart, checkout, subdomains, caching | see `docs/STATUS.md` |
| M3 | Mobile-first dashboard with the bottom menu | see `docs/STATUS.md` |
| M4 | Release: hosting, domain, real uploads, real email (`docs/store/RELEASE-CHECKLIST.md`) | not started |
| M5 | AI text and photo help | not started |
| M6 | Remove the website builder | done |

## 7. Success criteria for v1

- A new user on a phone creates a draft store in under 2 minutes and publishes it after adding a product.
- A customer orders from a phone without an account.
- No order is ever saved with a price or stock level the server did not confirm.
- The same products in two looks look like two different stores.
- Every screen works in Arabic and English without sideways scrolling at 360 px.

## 8. Open decisions (owner)

1. ~~May the website parts of the admin area be replaced with store numbers?~~ Yes (2026-12-31), done.
2. After the trial, should an unpaid store stay online? v1 keeps it online.
3. Hosting (Vercel or VPS) and the stores domain.
