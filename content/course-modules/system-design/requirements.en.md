Every design decision should trace back to a requirement. If the interviewer asks "why Cassandra?", the best answer starts with "because we need…". This lecture shows how to collect requirements quickly and turn them into design drivers.

## Functional requirements

Functional requirements say **what** the system does: the features and the behaviour users see. Write them as short user stories and keep the list small:

- Users can post a photo with a caption.
- Users can follow other users.
- Users see a feed of recent posts from people they follow.
- Users can like and comment.

Then agree on what is **out of scope**: direct messages, stories, ads, search. Cutting scope is not laziness; it lets you design the core properly in 45 minutes.

## Non-functional requirements

Non-functional requirements (NFRs, also "quality attributes") say **how well** the system must do it. They shape the architecture far more than features do.

| Attribute | Question to ask | Example target |
| --- | --- | --- |
| Scale | how many users, requests, data? | 200M DAU, 10k writes/s peak |
| Latency | how fast must key actions be? | feed p99 < 300 ms |
| Availability | how much downtime is acceptable? | 99.95% monthly |
| Consistency | can users see stale data? for how long? | likes may lag a few seconds; payments never |
| Durability | can we ever lose acknowledged data? | posts: never |
| Security and privacy | who may see what? regulations? | private accounts, GDPR, data residency |
| Cost | is there a budget or efficiency goal? | storage cost per user per month |
| Operability | deployments, observability, on-call | zero-downtime deploys |

Make targets measurable. "Fast" is not a requirement; "p95 under 200 ms for reads in the same region" is.

## Turning requirements into drivers

A few requirements usually dominate. Name them explicitly: "the design drivers are a 100:1 read/write ratio, a 300 ms feed latency and tolerance for a few seconds of staleness". Each driver points at tools:

| Driver | Typical consequence |
| --- | --- |
| Read-heavy, staleness OK | caches, read replicas, CDN, precomputed views |
| Write-heavy | partitioning, append-only logs, LSM-tree stores, batching |
| Strong consistency on money or inventory | single-leader writes, transactions, idempotency keys |
| Global users, low latency | multi-region deployment, geo-DNS, edge caching |
| Spiky traffic | queues to absorb bursts, autoscaling, rate limiting |
| Huge objects (video, images) | object storage + CDN, metadata in a database |
| Real-time updates | WebSockets or SSE, pub/sub fan-out |

## Constraints and assumptions

Constraints are given (must run on Azure, must reuse the existing user service, team of four). Assumptions are what you decide when nobody tells you. Both go on the whiteboard. When an assumption turns out wrong, you change the design, and that adaptability is itself a signal interviewers look for.

## Priorities and conflicts

Requirements conflict. A banking ledger can't be both always available during a network partition and always consistent; a social feed can choose availability. Ask the interviewer to rank them, or propose a ranking and justify it:

> "For the feed I'll favour availability and low latency over strict consistency: a post appearing two seconds late is fine, an error page is not. For the follow graph I want read-your-writes so a user immediately sees whom they followed."

Notice that one system can choose differently **per feature**. That's a sign of a mature design.

## A requirements checklist

- Users and clients: who, how many, where, on what devices.
- Core features (3–5) and explicitly excluded ones.
- Read and write patterns: ratio, peak versus average, hot items.
- Data: size per item, growth, retention, deletion rules.
- Latency targets for the key paths.
- Availability target and the cost of downtime.
- Consistency needs per feature.
- Security, privacy, compliance, multi-tenancy.
- Integration with other systems; existing constraints.
