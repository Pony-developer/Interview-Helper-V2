**The task.** *An online shop: 200,000 visitors a day, up to 2,000,000 on Black Friday. Orders must not be lost. The team is six people. Design the infrastructure and delivery.*

## Questions and answers

- Downtime? → 99.9 % (43 minutes a month), and none on Black Friday.
- Lost orders? → none. Lost views of a catalogue? → not terrible.
- Where are the users? → one country.
- What does the team know? → Node.js, PostgreSQL, a bit of Docker.

## Numbers

```text
 ordinary day: 200,000 × 20 requests ÷ 86,400 ≈ 46/s, peak ≈ 250/s
 Black Friday: ×10                            ≈ 2,500/s at the peak
 orders: 2 % buy → 40,000 at peak a day       ≈ several per second
```

Two different loads: **reading the catalogue** is huge but easily cached; **orders** are few, but precious.

## The scheme

```text
                   ┌── images, JS, catalogue pages (cached 60 s)
 user ─► CDN ──────┤
                   └──► balancer ─► API (3–30 copies, 2 zones)
                                     │     │
                              Redis ─┘     ├─► queue "orders" ─► worker ─► payments, email
                                           └─► PostgreSQL (managed, 2 zones)
                                                 └─► replica for the catalogue
```

## Decisions and reasons

| Decision | Why | What we pay |
| --- | --- | --- |
| A managed container service, not Kubernetes | six people, no one to look after a cluster | less flexibility |
| CDN caches the catalogue for 60 s | removes 90 % of the load | the price may be a minute old |
| An order is written to the database **in a transaction**, then a message goes to the queue (outbox) | the payment service may be down, but the order is not lost | the confirmation comes a bit later |
| Managed PostgreSQL in two zones | automatic failover | twice the price |
| Scaling by requests **and in advance** for Black Friday | autoscaling doesn't keep up with a spike | paying for idle copies |

## Delivery

Pull request → tests, scan → one image by SHA → staging → canary 10 % → 100 %. Rollback is one command. Terraform with separate states for dev and prod. From 20 November, only fixes are released (a **freeze**).

## If something dies

| What | What happens |
| --- | --- |
| One copy of the API | the balancer excludes it, users don't notice |
| A whole zone | the other works; the database switches in about a minute |
| Redis | slower, but works: reads go to the replica |
| The payment system | orders wait in the queue, the customer sees "being processed" |
| The whole region | restore from a backup in another: RTO 4 h. **I'd ask the business if that's enough** |

## Monitoring

SLO: 99.9 % of orders are successful; p95 of the catalogue below 300 ms. An alert on the burn rate and on **"no order has come in 5 minutes"**: it catches what technical metrics don't see.

## What I'd say at the end

"The weakest point is a single database for writing. Up to about a thousand orders a second it's enough. If there are more, I'd split orders by customer. But now it'd be needless complexity."
