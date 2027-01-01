# Security report: OWASP Top 10 (2025)

Date: 2027-01-01. Scope: the whole repository. Attacks were run against a local production build, before and after the fixes.

## Verdict

**Not ready for production yet.** The customer area is fixed. The admin login still has one high-risk hole (A-1),
which was not changed because the admin area needs the owner's permission (`CODE_RULES.md` §9).

Before launch:

1. Approve the admin fixes A-1 to A-4.
2. Set `TRUSTED_PROXIES` on the server, and make sure the app can only be reached through the proxy.
3. Make payment screenshots private (O-1).

## Comparison with OWASP

| OWASP 2025 | Result | Detail |
| --- | --- | --- |
| A01 Broken access control | Fixed, 1 open | Ownership checks held on every customer route. Fixed F-4, F-5. Open A-3 |
| A02 Security misconfiguration | Fixed, 1 open | F-3. Open O-4 |
| A03 Software supply chain | Fixed, 1 open | F-1, F-2. Open O-3 |
| A04 Cryptographic failures | 1 open | No secrets found in git (pattern search). Open O-1 |
| A05 Injection | Passed | 1,588 hostile text fields over 52 generated pages: no script got through |
| A06 Insecure design | Fixed, 2 open | F-6, F-7, F-8. Open O-2, O-6 |
| A07 Authentication failures | Fixed for customers, **open for admin** | F-9, F-10. Open A-1, A-2, O-2 |
| A08 Data integrity failures | 1 open | Polar webhook signature is checked. Open O-5 |
| A09 Logging and alerting | Partly fixed | Failed customer sign-ins are logged. Open A-4. No alerting exists |
| A10 Exceptional conditions | Fixed | F-11, F-12 |

## Fixed

| # | Risk | Problem | Fix |
| --- | --- | --- | --- |
| F-1 | Critical | Known vulnerabilities in Next.js, mongoose, better-auth and others; `next build` refused to finish | Updated; `npm audit` reports 0 |
| F-2 | Medium | Generated sites loaded the latest icon script from a CDN, unchecked | Version fixed and checked by hash |
| F-3 | Medium | No security headers | Framing, sniffing, referrer, HTTPS and permission headers on every response |
| F-4 | High | Scripts in a previewed site ran with the owner's session | Previews are sandboxed in their own origin |
| F-5 | Medium | Any URL was accepted as payment proof, which the admin then opens | Must be an image that customer uploaded |
| F-6 | High | AI generation had no limit, so one account could run up the bill | 5 per day, one at a time |
| F-7 | Medium | Unlimited upload links | Daily limits: projects 300, editor 300, payments 10 |
| F-8 | Medium | An expired account could still change projects | Refused before anything is written |
| F-9 | High | Behind two proxies all customers shared one sign-in limit; a forged address avoided the inquiry limit | Real client address, using `TRUSTED_PROXIES` |
| F-10 | Low | Sign-in revealed that an account was deactivated without its password | Only shown after the correct password |
| F-11 | Medium | Public endpoint accepted bodies of any size | 16 KB for public forms, 2 MB elsewhere |
| F-12 | Low | Internal error text (e.g. a missing key name) was sent to the browser | A fixed code is sent |

## Open: admin area (needs permission)

| # | Risk | Problem | Proposed fix |
| --- | --- | --- | --- |
| A-1 | **High** | A forged `X-Forwarded-For` avoids the login lockout: 12 of 12 wrong guesses were not blocked, so the password can be guessed without limit | Use the shared `clientIp` and bound the counter |
| A-2 | Medium | Logout does not cancel the admin token; a stolen one works until it expires (5 hours) | Store and revoke sessions |
| A-3 | Medium | The admin preview runs customer pages, with third-party scripts, next to the admin session | Sandbox it like the customer preview |
| A-4 | Medium | Admin logins and failed logins are not logged | Log them |

## Open: owner decisions

| # | Risk | Problem | Suggestion |
| --- | --- | --- | --- |
| O-1 | High | Payment screenshots can be read by anyone who has the link | Private folder in S3 with short-lived links (touches admin) |
| O-2 | Medium | No email verification or password reset, so fake accounts get free trials | Needs an email provider |
| O-3 | Medium | The Agenvo theme loads `cdn.tailwindcss.com`, which has no fixed version or hash | Build its CSS into the theme |
| O-4 | Medium | No script restriction in the content policy: the editor runs CDN scripts inside the app | After O-3 |
| O-5 | Medium | If Polar's cancel message is missed or arrives out of order, Pro stays active | Check the period end and the event time |
| O-6 | Low | The limit of 200 inquiries per site per day lets someone fill it and block real leads | Mark as spam instead of refusing |
| O-7 | Low | Rate limits are kept in memory, per server process | Shared store when running more than one |

The limits in F-6 and F-7 are suggestions. Change them in `generation/limits.ts` and `uploads/types.ts`.

## Not verified

- The icon hash against the live CDN: it was calculated from the official npm package, and the CDN was not reachable.
- The real Polar, S3 and AI services, and the production server, proxy and S3 bucket settings.
- The new Arabic messages need a human reader: `siteCreation.errors.generation_limit`,
  `siteCreation.errors.generation_running`, `projects.errors.subscription_required`.
