Interviewers see the same mistakes again and again, and they calibrate their expectations to the level you're applying for. Knowing both helps you aim your answer.

## Common mistakes

1. **Jumping into the solution.** Drawing Kafka in minute two, before knowing what the system does. Always clarify first.
2. **No numbers.** "It needs to scale" without estimates leads to designs that are either fragile or absurdly over-built.
3. **Over-engineering.** Microservices, multi-region active-active and three databases for 100 requests per second. Complexity must be justified by a requirement.
4. **Buzzword bingo.** Naming technologies without explaining why or how they behave. "We'll use Cassandra" is weak; "a wide-column store partitioned by conversation ID because…" is strong.
5. **Ignoring the data model.** Boxes and arrows with no idea what is stored where, how it's keyed, or how queries hit it.
6. **No trade-offs.** Presenting one option as obviously right. Interviewers want alternatives weighed against requirements.
7. **Forgetting failure.** Designs that only work when everything is up: no timeouts, retries, idempotency, replication, failover.
8. **Single points of failure** left unaddressed: one database, one queue broker, one scheduler instance.
9. **Hand-waving consistency.** Not noticing that two users can buy the last item, or that replicas lag.
10. **Silent thinking.** Long pauses with no narration; the interviewer can't credit reasoning they don't hear.
11. **Not listening.** Missing hints, ignoring a new constraint, or defending a choice the interviewer has shown to be broken.
12. **Running out of time** on one component. Keep an eye on the clock; breadth first, then depth.
13. **Forgetting operations.** No monitoring, deployment or security story, especially at senior level.

## What each level is expected to show

| Level | Typical expectations |
| --- | --- |
| **Junior / entry** | Often no full design round. If there is one: understands client–server, databases, caching basics, REST APIs; can design a simple service with guidance. |
| **Middle** | Produces a working high-level design for a well-known problem with some guidance; knows the building blocks (load balancers, caches, queues, replication, sharding basics); estimates roughly; identifies obvious bottlenecks; can go into one or two deep dives. |
| **Senior** | Drives the interview with little guidance; precise requirements and estimates; justified choices with trade-offs; deep dives in several areas (consistency, partitioning, failure handling); proactively covers failure modes, monitoring, deployment and evolution; adapts smoothly to new constraints. |
| **Staff / principal** | Everything above, plus: reasons about organisational and long-term aspects (team boundaries, migration paths, cost, build versus buy, platform concerns); spots subtle issues (consistency anomalies, tail latency amplification, operational risks); frames the problem better than it was posed; can go deep in any area the interviewer chooses. |

## Signals interviewers write down

- **Problem navigation**: clarified, scoped, prioritised.
- **Solution design**: coherent, meets requirements, appropriately simple.
- **Technical depth**: correct understanding of how components behave.
- **Trade-offs**: explicit, tied to requirements.
- **Communication**: structured, collaborative, responsive to feedback.
- **Operational maturity** (senior+): failures, observability, deployment, security, cost.

## Domain variations

- **Frontend system design**: component architecture, state management, rendering strategy (SSR/CSR/SSG), performance (bundles, caching, images), offline, accessibility, API contracts with the backend (BFF, GraphQL), real-time updates.
- **Data engineering**: pipelines, batch versus stream, schemas and evolution, data quality, warehouses and lakes, backfills.
- **ML systems**: feature stores, training versus serving, latency budgets for inference, monitoring model drift, feedback loops.
- **Mobile**: offline sync, battery and bandwidth, push notifications, API versioning for old app versions.

Adapt the same framework; the requirements and building blocks change.

## A self-review rubric after each practice session

- Did I spend the first 5 minutes on requirements and write them down?
- Did I estimate, and did the numbers change any decision?
- Was every component justified?
- Did I cover at least two deep dives with alternatives?
- Did I mention failures, monitoring and security?
- Did I finish on time with a summary?
