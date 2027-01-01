# AI agents (MCP)

A seller connects their own AI agent to their store, then runs the store by talking to it.

## Connecting

```mermaid
flowchart TD
  A[Seller pastes mcpUrl into the agent] --> B[POST /api/mcp without token]
  B --> C[401 with resource_metadata]
  C --> D[GET /.well-known/oauth-protected-resource and oauth-authorization-server]
  D --> E[POST /api/oauth/register]
  E -->|bad redirect address| E1[400 invalid_redirect_uri]
  E --> F[(agent_clients)]
  F --> G[GET /connect: ConnectPage]
  G -->|signed out| H[/sign-in, then back with the whole query/]
  H --> G
  G --> I{checkAuthorizeRequest}
  I -->|not ok| I1[Error on the page, no redirect]
  I -->|ok| J[ConnectForm: Allow or Don't allow]
  J --> K[POST /api/agents/approve]
  K -->|not allowed| K1[redirectTo with error=access_denied]
  K -->|allowed| L[(agent_codes: code, 5 minutes)]
  L --> M[redirectTo with code, state, iss]
  M --> N[POST /api/oauth/token with PKCE]
  N -->|code used, expired or wrong| N1[400 invalid_grant]
  N --> O[(agent_connections: access and refresh tokens)]
```

## Using

```mermaid
flowchart TD
  A[Seller asks the agent] --> B[POST /api/mcp with Bearer token]
  B -->|foreign Origin| B1[403]
  B --> C{Find user by token}
  C -->|missing, expired, removed or deactivated| C1[401 invalid_token]
  C1 --> C2[POST /api/oauth/token: refresh_token]
  C2 --> B
  C --> D[mcp/protocol: read JSON-RPC]
  D -->|bad message or headers| D1[400 error]
  D --> L{A change, and already 60 in the last minute?}
  L -->|yes| L1[Result with isError: stop and wait]
  L -->|no| E[mcp/tools: check arguments with zod]
  E -->|unknown tool| E1[error -32602]
  E -->|bad arguments| E2[Result with isError]
  E --> F[Store, product, order or upload service]
  F -->|trial ended or action refused| F1[Result with isError]
  F --> G[(MongoDB)]
  F --> H[(S3: upload link)]
  G --> I[Result: content and structuredContent]
  H --> I
  I --> A
  I -->|a change, done or refused| R[recordAction]
  E2 --> R
  F1 --> R
  R --> S[(agent_actions, 90 days)]
  S --> T[/shop/agents: ActionList, and the user page of the admin/]
```

## A photo from a link

`save_photos_from_links` and `set_logo`. The server opens an address given by a stranger, so every address is checked.

```mermaid
flowchart TD
  A[save_photos_from_links or set_logo] --> B[savePhotoFromLink]
  B -->|no store, trial ended or no storage| B1[Refusal]
  B --> C{fetchPhoto: http or https, no sign-in part?}
  C -->|no| C1[bad_link]
  C -->|yes| D{checkedLookup: is every network address public?}
  D -->|no, not found or over 12 seconds| D1[not_reachable]
  D -->|yes| E[Open exactly that address]
  E -->|redirect, up to 3| C
  E -->|over 8 MB| E1[photo_too_large]
  E --> F{readPhoto: do the bytes say JPG, PNG or WebP?}
  F -->|no| F1[not_a_photo]
  F -->|yes| G[(storeFile: R2 or S3)]
  G --> H[public_url for a product, the cover or the logo]
```

The seller removes a connection in `/shop/agents`: `ConnectionList` → `DELETE /api/agents/{id}` → `removeConnection`.

## Tools

- Store: `get_store`, `create_store`, `update_store`, `suggest_looks` ([designs.md](designs.md)), `update_seo`, `update_pixels`, `get_photo_upload_link`, `save_photos_from_links`, `set_logo`,
  `remove_logo`
- Products: `list_products`, `add_product`, `add_products`, `update_product`, `update_products`, `delete_product`
  (needs the exact name)
- Orders: `list_orders` (also finds one by number, name or phone), `get_sales_summary`, `update_order_status`
- Designs ([designs.md](designs.md)): `get_design`, `change_design`, `get_design_guide`, `save_design_draft`, `list_design_drafts`, `apply_design`

## Checking that the tools work

- Before an image is published, `.github/workflows/docker.yml` runs every test. `tests/pipeline/agents-coverage.test.ts` fails when a
  tool has no test in which it works, no check in `check-agents.ts`, or no name in the seller's list.
- On the live server: `npm run check:agents -- https://example.com` (see `docs/deploy.md`).

```mermaid
flowchart TD
  A[npm run check:agents] --> B[Sign in as the test account and connect like a real agent]
  B --> C{Does the account have another store, or a published one?}
  C -->|yes| C1[Stop: nothing is changed]
  C -->|no| D[Call every tool on the unpublished store BOCHKE check]
  D --> E[Delete the products it made, remove the connection]
  E --> F[OK or FAILED for each tool]
```
