Two tools rescue an overloaded system most often: a **cache** (don't do the same work twice) and a **queue** (don't do it right now).

## Cache

```text
 browser ─► CDN ─► nginx ─► application ─► Redis ─► database
   ms        10 ms                          1 ms      20 ms
```

The closer to the user, the faster.

**Cache-aside**, the commonest pattern:

```text
 1. look in Redis → found → return it
 2. not found → read from the database → put in Redis with a TTL → return
```

| Trouble | What happens | Cure |
| --- | --- | --- |
| **Stale data** | price changed, the cache shows the old one | TTL, deletion on write |
| **Stampede** | a popular key expires, 1,000 requests hit the database | a lock, random TTL (jitter) |
| **Penetration** | queries for things that don't exist | cache the "nothing" too |
| **Cold start** | after a restart the cache is empty | warm up in advance |

A joke with truth in it: "There are two hard things in computer science: cache invalidation, naming things and off-by-one errors."

Redis as a cache must have `maxmemory` and an eviction policy (`allkeys-lru`), or it takes all memory. And the system must **survive without it**: slower, but alive.

## CDN

A network of servers around the world that keeps copies of your files near users.

```text
Cache-Control: public, max-age=31536000, immutable    ← app.3f9a2c.js
Cache-Control: no-cache                               ← index.html
```

Files with a hash in the name are cached forever; `index.html` is always rechecked. This makes a frontend release instant and safe.

## Queue

A producer puts a message, a consumer takes it when it can.

| | Queue (RabbitMQ, SQS, Service Bus) | Log (Kafka, Event Hubs) |
| --- | --- | --- |
| A message after reading | is deleted | stays for days |
| Consumers | share the work | each reads everything, with its own position |
| Reread yesterday's | no | yes |
| For | tasks: "send a letter" | events: "an order was created" |

## Delivery guarantees

- **At most once**: may be lost.
- **At least once**: may repeat. **The usual one.**
- **Exactly once**: in practice = at least once + **an idempotent consumer**.

An idempotent consumer remembers the IDs of processed messages and skips repeats.

## Operating queues

| Watch | Why |
| --- | --- |
| **Queue length / lag** | grows → consumers can't keep up; scale by it (KEDA) |
| **Age of the oldest message** | the best metric for an alert |
| **Dead-letter queue** | messages that failed N times. Alert if not empty |

A **poison message** breaks the consumer, returns to the queue, and breaks it again. That's why a limit on attempts and a DLQ are obligatory.
