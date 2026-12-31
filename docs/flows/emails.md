# Emails

A notification is saved first and emailed after, so a slow or failing email never blocks the seller or customer.

```mermaid
flowchart TD
  A[New order, sign-up, payment: notify] --> B[(Email queue in MongoDB)]
  B --> C[dispatchQueuedEmails, after the response]
  T[emails container, every minute] --> R[POST /api/internal/notifications/dispatch]
  R -->|wrong x-cron-secret| R1[401]
  R -->|CRON_SECRET not set| R2[503]
  R --> C
  C --> P{getEmailProvider: EMAIL_TRANSPORT}
  P -->|none| N[Nothing is sent, marked as skipped]
  P -->|console, development only| L[Printed]
  P -->|resend| S[Resend API]
  P -->|key or from address missing| E[Error in the log, emails stay in the queue]
  S -->|accepted| OK[Marked as sent]
  S -->|refused| W[Tried again after 1, 5, 15 and 60 minutes]
  W -->|5 tries failed| F[Marked as failed with the reason]
```
