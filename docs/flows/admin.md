# Admin area

For the owner only, in English, with its own sign-in. On phones the menu is at the bottom (Home, Stores, Users, Payments,
More); on wide screens it is at the side.

## Pages

```mermaid
flowchart TD
    L[/admin/login/] --> G{requireAdminPage}
    G -- no session --> L
    G --> H["/admin: getTasks, getOverview"]
    G --> S["/admin/stores: listAdminStores"]
    G --> U["/admin/users: listUsers, filter by plan"]
    G --> P["/admin/payments: listAdminPayments, to check first"]
    G --> M["/admin/more: Messages, Settings, Sign out"]
    H -- needs you --> P
    H -- needs you --> F[/admin/feedback: Messages/]
    H -- trials ending --> U
    S --> S1["/admin/stores/[id]: getAdminStore, counts only"]
    M --> F
    F --> N[/admin/feedback/new/]
    U --> U1["/admin/users/[id]"]
    U1 --> N
    S1 --> N
```

The admin sees how many orders a store has, never who ordered.

## Close a store

```mermaid
flowchart TD
    A[Close this store + reason] --> B["POST /api/admin/stores/[id]/close"]
    B -- no admin session --> B1[401]
    B -- no reason --> B2[400]
    B --> C[setStoreClosed: closedReason in stores]
    C -- unknown store --> C1[404]
    C -- already closed --> C2[200, nobody is told twice]
    C --> D[clearStoreCache: the store page answers 404, orders are refused]
    C --> E[activity log, bell and email to the seller with the reason]
    E --> F[Seller sees ClosedNotice in Home and My store]
    F -- tries to publish --> F1[403 store_closed]
    G[Allow this store again] --> H["POST /api/admin/stores/[id]/open"]
    H --> I[closedReason = null: the seller's own published choice counts again]
```

## Message to sellers

```mermaid
flowchart TD
    A["Who: a group, or people by name"] --> B[Write the message, email or not]
    B --> C[Confirm: how many sellers]
    C --> D[POST /api/admin/messages: sendMessage]
    D -- bad input --> D1[400]
    D -- nobody left --> D2[409 no_recipients]
    D -- email for more than 20 --> D3[409 too_many_emails]
    D --> E[sendAdminMessage: a bell notification for each seller]
    E -- email chosen --> F[Email outbox]
```

Deactivated accounts get no messages. Shoppers are not in the admin: they have no account and belong to the seller.

## Sign-in and sessions

```mermaid
flowchart TD
    A[POST /api/admin/session] --> B{"5 failures from this visitor in 15 minutes? (visitorIp: an IPv6 /64 is one visitor)"}
    B -- yes --> B1[429 and a log line, also with the right password]
    B -- no --> C{Email and password match the environment?}
    C -- no --> C1[401 and a log line with the address]
    C -- yes --> D[Signed cookie for 5 hours, log line with the address]
    D --> E[requireAdminPage / requireAdminApi]
    E --> F{Signature and time valid, and not in admin_signed_out_sessions?}
    F -- no --> F1[Sign-in page, or 401]
    F -- yes --> G[Served]
    H[Sign out: DELETE /api/admin/session] --> I[(admin_signed_out_sessions, until the session would end)]
    I --> F
```
