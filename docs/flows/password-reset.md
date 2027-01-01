# Password reset

A seller who forgot the password gets a link by email and chooses a new one. The link is never saved in the email queue.

```mermaid
flowchart TD
  S[/sign-in: Forgot your password?/] --> F[/forgot-password: canSendEmail/]
  F -- email is switched off --> U[Says that a link cannot be sent now]
  F -- yes --> R[ForgotPasswordForm: POST /api/auth/request-password-reset]
  R -- more than 3 in a minute --> L[429 too_many_requests]
  R --> A[The same answer whether or not the account exists]
  R -- account exists --> T[(better-auth saves a token for one hour)]
  T --> E[sendResetEmail, not awaited: Resend]
  E -- refused --> G[Error in the log, the seller asks again]
  E --> P[/reset-password?token=.../]
  P --> C[ResetPasswordForm: POST /api/auth/reset-password]
  C -- used, wrong or old token --> X[invalid_link, ask for a new one]
  C -- shorter than 8 --> Y[password_too_short]
  C --> D[Password saved, every session of the account ended]
  D --> Z[savePasswordReset: connected AI agents and waiting codes stop working]
  Z --> S
```
