**The task.** *A company uses Dynamics 365 and an old ERP in its own data centre. Each order from CRM must get to the ERP, and stock levels must come back to CRM every 15 minutes (50,000 products). The ERP is down for maintenance every Sunday night. Design the integration and its delivery.*

A typical design question for a Dynamics developer.

## Questions first

- How fast must an order get there? → within 5 minutes.
- May it be duplicated? → **no**, that's two deliveries to a client.
- Does the ERP have an API? → REST, but only from the internal network.
- Who'll support it? → two CRM developers.

## The scheme

```text
 ORDERS
 Dataverse ──async step──► Service Bus ──► Function ──VPN/private──► ERP
              │              queue            │
              │                └─► dead-letter ─► alert
              └── message: order ID only (the rest is read by the Function)

 STOCK
 timer, 15 min ─► Function ─► ERP: "what's changed since …?" ─► Dataverse UpsertMultiple
```

## Why this way

| Decision | Alternative | Why not |
| --- | --- | --- |
| An asynchronous step and a queue | a synchronous plug-in calls the ERP | ERP is down → users can't save an order; the 2-minute limit |
| The message carries only the ID | the whole order | by the time it's processed it may be out of date |
| Upsert with an **alternate key** (the ERP's product code) | look up, then create or update | twice as many requests, race conditions |
| Only changed products | all 50,000 each time | service protection limits (429) |
| A private network (VPN, Hybrid Connection) | opening the ERP to the internet | security |

## Not to duplicate an order

"At least once" delivery means a repeat **will** happen. So:

1. The Function sends the ERP an idempotency key = the order's GUID.
2. If the ERP doesn't support it, the Function first asks "is there an order with this external number?".
3. After success it writes the ERP's number to the order in CRM.

## Sunday maintenance

The Function gets an error → the message returns to the queue and is retried with growing pauses. The queue's message lifetime must exceed the maintenance, and the number of attempts must be large enough, or everything goes to dead-letter at 2 a.m. An alternative: a schedule switch that stops the Function for those hours; messages simply wait.

## Limits of Dataverse

6,000 requests in 5 minutes per user, plus limits on execution time and concurrency. So: `UpsertMultiple` in batches of 100–1,000, a separate application user for each integration, and obedience to `Retry-After`.

## Delivery

- Solution: the pipeline from this course (managed, deployment settings).
- Function and queue: Bicep + GitHub Actions, OIDC.
- **The order of deployment matters**: first the Function that understands both the old and the new message, then the plug-in that sends the new one.

## Monitoring

| Alert | Meaning |
| --- | --- |
| Dead-letter isn't empty | an order didn't get through: act! |
| The oldest message is over 10 minutes old | the goal of 5 minutes is missed |
| Stock hasn't been updated for an hour | the timer or the ERP |
| Client secret expires in 30 days | (better: managed identity, and no such alert) |

And a **reconciliation** once a day: compare the number and sum of orders in both systems. It finds what nobody foresaw.
