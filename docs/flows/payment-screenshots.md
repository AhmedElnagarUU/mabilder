# Payment screenshots

A seller who paid by wallet may send a screenshot. It shows a name and a phone number, so only that seller and the admin can open it.

```mermaid
flowchart TD
  A[WalletPaymentForm: canKeepProofs] -- no S3_PRIVATE_BUCKET --> A1[The screenshot field is hidden]
  A --> B[POST /api/uploads, slot payments: requestProofUpload]
  B -- more than 20 in 24 hours --> B1[429 upload_limit]
  B --> C[(Private bucket: users/userId/payments/file, signed PUT)]
  C --> D[POST /api/billing/payments with /api/billing/payments/proofs/file]
  D -- any other address --> D1[400 invalid_request]
  D --> E[(payments)]
  F[Seller opens it: GET /api/billing/payments/proofs/file] --> G{Signed in?}
  G -- no --> G1[401]
  G -- yes --> H[openProof in the folder of this user]
  I[Admin opens it: GET /api/admin/payments/id/proof] --> J{requireAdminApi}
  J -- no --> J1[401]
  J -- yes --> K[openPaymentProof in the folder of the payer]
  E --> K
  H --> L[302 to a link that works for one minute]
  K --> L
  K -- payment from before the private bucket --> M[302 to its old public address]
```
