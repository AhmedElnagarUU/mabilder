# Inquiries (W1): website requests, WhatsApp button, Inbox, admin counts

A visitor of a generated website sends a quote request; it is spam-checked, saved, and shown in the owner's Inbox with a notification. The admin sees counts only.

```mermaid
flowchart TD
  V[Visitor fills the contact form] --> JS{JavaScript on?}
  JS -- yes --> SJ[site.js: JSON fetch with elapsedMs, loading state]
  JS -- no --> FP[Plain form post to data-endpoint]
  SJ --> R[POST /api/public/sites/siteId/inquiries]
  FP --> R
  R --> BC{Body over 16 KB, counted while reading?}
  BC -- yes --> B400
  BC -- no --> CI[clientIp: last address not in TRUSTED_PROXIES, hashed as the visitor]
  CI --> S[submitInquiry in inquiries/service.ts]
  S --> O{Site exists and owner active?}
  O -- no --> N404[404 site_not_found, nothing stored]
  O -- yes --> H{Honeypot filled or under 3 s?}
  H -- yes --> SD[200 ok, nothing stored]
  H -- no --> Z{zod fields and normalizePhone valid?}
  Z -- no --> B400[400 invalid_request shown as form error]
  Z -- yes --> RL{5 per visitor per hour or 200 per site per day?}
  RL -- over --> B429[429 rate_limited, nothing stored]
  RL -- ok --> SP{findContentSpam or same phone in 24 h?}
  SP -- spam --> SS[Save spam=true with spamReason, expires in 30 days]
  SP -- valid --> SV[Save valid request, expires in 12 months]
  SV --> NT[notify owner: inquiry_received en/ar]
  SS --> WA[No notification]
  SV --> OK[200 ok, or 303 back with ?sent=1 for form posts]
  SS --> OK
  NT --> IB
  OK --> M[site.js shows the thank-you message]
  IB[Owner opens /dashboard/inbox] --> GI[getInbox: owns site? access state]
  GI -- trial or Pro --> LST[InboxList: filter, details, tel and wa.me links]
  GI -- expired --> LCK[InboxLocked: count and Subscribe, requests keep saving]
  LST --> PA[PATCH or DELETE /api/sites/siteId/inquiries/inquiryId]
  PA --> US[updateInquiryState: status, Mark spam, Not spam, delete]
  US -- Not spam on a never-notified request --> NT
```

Site visit request and "Ask about this project" (W2):

```mermaid
flowchart TD
  PP[Project page: renderCtaSection button, href contact.html?project=slug in the same language] --> CP[Contact page loads site.js]
  CP --> RP{slug matches a data-project-slug on the page?}
  RP -- no --> NP[Ignored: forms stay without a project]
  RP -- yes --> FP[fillProject: hidden projectSlug set, About: title shown with textContent]
  CP --> TB[Tab list shown by JS: Request a quote or Book a site visit; without JS both forms are stacked]
  TB --> VF[Visit form: name, phone, service, location, preferredDay, preferredTime, note, hidden kind=visit]
  FP --> VF
  VF --> R[POST /api/public/sites/siteId/inquiries]
  R --> PS[parseSubmission in inquiries/service.ts: kind picks visitSchema or quoteSchema]
  PS -- bad phone, bad time, or day not in the allowed range --> B400[400 invalid_request shown on the form]
  PS -- ok --> SP[Same honeypot, fill time, rate limit and spam checks as W1]
  SP --> RS[resolveProjectSlug: listSiteProjects with projectSlugs of the stored content]
  RS -- slug not a project of this site --> DR[projectSlug dropped, request still saved]
  RS -- match --> KP[projectSlug kept]
  DR --> SV[insertInquiry with kind visit]
  KP --> SV
  SV --> NT[notify inquiry_received with kind visit: says site visit, en and ar]
  NT --> IB[Inbox: kind badge, kind filter, preferred day and time, project title link to the preview page]
```

Reviews with owner approval (W3):

```mermaid
flowchart TD
  RF[Contact section, third tab Leave a review: name, accessible radio stars 1-5, comment max 600, optional project, hidden kind=review] --> R[POST /api/public/sites/siteId/inquiries]
  R --> PS[parseSubmission: reviewSchema, no phone; comment is stored as message]
  PS -- rating not 1-5 integer, comment over 600, unknown field --> B400[400 invalid_request shown on the form]
  PS -- ok --> SD{Honeypot, under 3 s, or rate limit?}
  SD -- yes --> DR[200 silent drop, or 429 rate_limited]
  SD -- no --> RD{hasReviewedToday: same visitorHash, same site, last 24 h?}
  RD -- yes --> B429[429 rate_limited, nothing stored]
  RD -- no --> CS{findContentSpam on name and comment: links, gibberish}
  CS -- spam --> SS[Save review spam=true, reviewStatus pending, no notification]
  CS -- valid --> SV[Save review, reviewStatus pending, expires in 12 months]
  SV --> NT[notify owner: inquiry_received with kind review, en and ar]
  NT --> IB[Inbox Reviews tab: InboxList shows stars, comment, Approve and show, Hide, Delete]
  SS --> IB
  IB --> PA[PATCH reviewStatus or DELETE /api/sites/siteId/inquiries/inquiryId]
  PA --> US[updateInquiryState / deleteInquiry: owner check, 404 for user B]
  US --> PR[publishReviews in inquiries/reviews.ts]
  PR --> LR[listApprovedReviews: approved, not spam, newest first]
  LR --> RF2[refreshFactBlocks with reviews: facts.reviews, testimonials block props from buildTestimonialsProps]
  RF2 --> SC[saveContent renders the site again, no AI call]
  SC --> SH[Home testimonials: up to 6 reviews, escaped by renderText; average stars only with 3 or more approved reviews]
  RF2 -- no approved reviews and no brief testimonials --> GONE[Fact block dropped as before]
```

Admin counts and the WhatsApp button:

```mermaid
flowchart TD
  A[Admin opens overview or a user page] --> GO[getOverview / getUserDetail in admin/service.ts]
  GO --> GS[getInquiryStats / getInquiryCountsForOwner in inquiries/service.ts]
  GS --> DB[(inquiries collection: counts only)]
  DB --> AV[OverviewCards and UserDetailView show numbers, never names, phones or messages]
  W[Owner opens /dashboard/inbox: WhatsAppSettingsForm shows even when the inbox is locked, status On with number or Off] --> SWT{Switch on?}
  SWT -- off --> WP[PUT /api/sites/siteId/whatsapp enabled=false]
  SWT -- on, number empty --> NR[Form error numberRequired, no request]
  SWT -- on, number --> WP2[PUT /api/sites/siteId/whatsapp enabled=true and number]
  WP2 -- invalid number --> B400[400 invalid_request shown as form error]
  WP --> SW[saveWhatsapp in site-creation/service.ts]
  WP2 -- valid --> SW
  SW --> GN[generateSite renders the site again with the new setting]
  GN --> BTN[resolveWhatsAppUrl: wa.me button only when enabled with a number; default and demo previews: no button]
```
