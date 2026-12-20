System design is the art of turning a vague product idea ("users share photos with friends") into a set of components, data flows and decisions that keep working when there are ten million users instead of ten. It sits between architecture and engineering: you don't write the code, but every box you draw has to be something a team can build, run and pay for.

## Why companies ask about it

A coding interview checks whether you can write a correct function. A system design interview checks whether you can be trusted with a service that other people depend on:

- Can you clarify a fuzzy problem before solving it?
- Do you know the standard building blocks (load balancers, caches, queues, databases, CDNs) and their limits?
- Can you estimate the load and pick a design that matches it, without overbuilding?
- Do you see the failure modes: what happens when a server, a datacentre or a dependency dies?
- Can you explain trade-offs out loud and change direction when the interviewer adds a constraint?

There is no single correct answer. Two strong candidates can draw very different diagrams and both pass, because the evaluation is about **reasoning**, not about matching a reference solution.

## What a "system" means here

Most questions are about backend systems that serve many users over the internet:

| Kind | Examples | What dominates |
| --- | --- | --- |
| Read-heavy services | news feed, URL shortener, product catalogue | caching, replication, CDNs |
| Write-heavy services | metrics ingestion, logging, IoT telemetry | partitioning, append-only storage, batching |
| Real-time systems | chat, multiplayer games, ride hailing | persistent connections, fan-out, presence |
| Transactional systems | payments, bookings, inventory | consistency, idempotency, auditing |
| Data-intensive systems | search, recommendations, analytics | indexing, batch and stream processing |

## The core vocabulary

- **Scalability**: the system handles more load by adding resources.
- **Latency**: how long one request takes (measure it with percentiles: p50, p95, p99).
- **Throughput**: how many requests or bytes per second the system handles.
- **Availability**: the share of time the system works (99.9% = about 8.8 hours of downtime a year).
- **Durability**: once data is acknowledged, it is not lost.
- **Consistency**: every reader sees the same, up-to-date data (there are many levels of it, as you'll see).
- **Fault tolerance**: the system keeps working when parts of it fail.
- **Maintainability**: people can understand, operate and change it.

These properties pull against each other. Synchronous replication improves durability but adds latency. Caching improves latency but risks stale data. Much of system design is choosing which property to sacrifice, and how much, for a given product.

## How this course is organised

1. **Foundations**: the interview framework, requirements and estimation.
2. **Building blocks**: networking and APIs, scaling and load balancing, caching, databases, replication and sharding, distributed systems theory, queues and streams, service architecture, resilience, observability and security, and specialised components (IDs, Bloom filters, search, geo-indexes).
3. **Case studies**: a dozen classic designs (URL shortener, news feed, chat, notifications, autocomplete, web crawler, video streaming, ride hailing, payments, ticket booking, file sync, job scheduler) worked through with the framework.
4. **The interview**: a playbook, cheat sheets, common mistakes and mock interviews.

Each module has lectures, a quiz and at least one practice. The practices are small JavaScript programs that run in your browser: you implement the heart of a building block (a consistent hash ring, a token bucket, an LRU cache, vector clocks) and the output is checked. Writing them makes the ideas concrete in a way diagrams can't.

## How to study

- Read a lecture, then explain its main trade-off out loud in two minutes. If you can't, reread.
- After each module, sketch where its building block would appear in a system you know.
- For the case studies, try the design yourself for 30 minutes **before** reading the lecture, then compare.
- Keep a personal cheat sheet: numbers, trade-offs, failure modes.
