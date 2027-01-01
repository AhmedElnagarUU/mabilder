# Security checks

Shared protections around the customer area. The full review is in `docs/security-report.md`.

```mermaid
flowchart TD
  RQ[Any request] --> HD[next.config.ts: security headers on every response]
  HD --> KIND{What is requested?}

  KIND -- "/preview or template-preview" --> SB[CSP sandbox: the page gets its own origin, no session access]
  SB --> TF{isThemeFile: assets/name.css or .js?}
  TF -- yes --> FILE[Served without a session: no customer data]
  TF -- no --> OWN{Signed-in owner of the site?}
  OWN -- no --> N404[404]
  OWN -- yes --> PAGE[Page served]

  KIND -- JSON API --> RB[readJson: counts bytes, 2 MB at most]
  RB -- too large or not JSON --> B400[400 invalid_request]
  RB -- ok --> SVC[Feature service: session, ownership, access state]

  KIND -- sign in --> IP[better-auth rate limit by client IP, using TRUSTED_PROXIES]
  IP -- over --> R429[429]
  IP -- ok --> PW{Password correct?}
  PW -- no --> LOG[401 and a failed sign-in log line with the IP]
  PW -- yes --> ACT{Account deactivated?}
  ACT -- yes --> F403[403]
  ACT -- no --> SES[Session created]

  KIND -- "POST /api/uploads" --> UL{Under the daily limit? projects 300, editor 300, payments 10}
  UL -- no --> U429[429 upload_limit]
  UL -- yes --> PUT[Presigned upload URL]
  PUT --> PRF[Payment proof: must be an image this user uploaded, isOwnProofUrl]
```
