At Middle and Senior interviews you'll be asked to **design** something: "Draw how you'd deploy an online shop". There's no single right answer. They watch how you think.

## A plan for 40 minutes

| Minutes | Step |
| --- | --- |
| 5 | **Questions**: requirements and limits |
| 5 | **Numbers**: the load, the data |
| 10 | **A simple scheme** that works |
| 15 | **Depth**: failures, scaling, delivery, security |
| 5 | **Trade-offs** and what you'd improve later |

The commonest mistake is to start drawing Kubernetes in the first minute.

## Questions worth asking

- How many users, now and in a year? Where are they?
- How much downtime is acceptable (SLO)? What does an hour of it cost?
- How much data may be lost (RPO)?
- How many teams and people? What do they already know?
- The budget? The law (GDPR, where data is stored)?

## Estimating quickly

```text
 1,000,000 users a day × 10 requests ÷ 86,400 s ≈ 115 requests/s on average
 peak ≈ ×5                                     ≈ 600 requests/s
 one copy withstands 150 requests/s             → 4 copies + reserve = 6
 10 KB per request × 10,000,000                 ≈ 100 GB of traffic a day
```

You needn't be exact. The order of magnitude decides the architecture.

## A base that fits most tasks

```text
 users ─► CDN ─► load balancer ─► application (≥ 2 copies, 2 zones)
                                     │        │
                                  cache     queue ─► workers
                                     │
                                  database (primary + replica, backups)

 around it:  CI/CD │ IaC │ monitoring │ secrets
```

Begin with it and then complicate **only in response to a requirement**.

## Trade-offs aloud

Good phrases:

- "I'd choose X because of Y. If Z changes, I'd move to W."
- "It's more expensive, but we need 99.95 %."
- "For a team of three I wouldn't take Kubernetes: Container Apps is enough."
- "The weak spot here is the database: one for all."

**Simplicity is an argument.** Senior engineers are recognised by what they *didn't* add.

## A checklist before you finish

1. What happens if **any** box in the scheme dies?
2. How does a new version get there, and how do you roll back?
3. How will I know it's bad before the users do?
4. Where are the secrets, and who has access?
5. How much does it cost?
6. How do you restore from nothing?
