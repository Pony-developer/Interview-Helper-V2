In an event-driven architecture, services announce what happened ("OrderPlaced", "PaymentCaptured") and other services react. It's the backbone of loosely coupled microservices, and it has a few patterns you must know to make it reliable.

## Events, commands and queries

| | Meaning | Example | Coupling |
| --- | --- | --- | --- |
| Event | a fact, past tense; the publisher doesn't care who listens | `OrderPlaced` | low |
| Command | a request to a specific service to do something | `ReserveStock` | medium: the sender knows the receiver |
| Query | a request for data, expects a reply | `GET /customers/42` | runtime dependency |

## Benefits and costs

Benefits: services evolve and deploy independently; adding a consumer (analytics, fraud, recommendations) needs no change to the publisher; temporary consumer outages don't block publishers; natural audit trail.

Costs: eventual consistency between services; the end-to-end flow is harder to see (use tracing and good event catalogues); duplicates and ordering must be handled; schema evolution needs discipline.

## The dual-write problem

```text
BEGIN; INSERT INTO orders …; COMMIT;     ✓
publish("OrderPlaced")                    ✗ broker down / process crashes
```

The order exists, but nobody hears about it: no payment, no email. Publishing **before** commit is worse: the event goes out, then the transaction rolls back. You can't atomically write to two different systems without distributed transactions.

## Transactional outbox

1. In the **same local transaction** as the business change, insert the event into an `outbox` table:

   ```sql
   BEGIN;
   INSERT INTO orders (id, …) VALUES (…);
   INSERT INTO outbox (id, aggregate_id, type, payload, created_at) VALUES (…);
   COMMIT;
   ```

2. A **relay** reads new outbox rows and publishes them to the broker, then marks them published (or deletes them).
   - **Polling publisher**: query `outbox` every few hundred milliseconds. Simple; adds DB load and latency.
   - **Change data capture (CDC)**: a tool such as Debezium tails the database log (WAL/binlog) and streams inserts into the outbox to Kafka. Low latency, no polling.
3. The relay may publish an event twice (crash after publishing, before marking), so delivery is **at least once**. Consumers must be idempotent; the event `id` is the dedup key.

The mirror pattern on the consumer side is the **inbox**: record processed message ids in the consumer's database in the same transaction as the effect.

## Change data capture beyond the outbox

CDC can stream **every** row change of selected tables as events. Great for: feeding search indexes, caches and warehouses; migrating data; strangling a legacy system. But raw table changes expose your internal schema to consumers; for public events between teams, prefer explicit domain events (outbox) with a stable contract.

## Event-carried state transfer

Consumers keep a **local copy** of the data they need, built from events (the shipping service keeps customer addresses from `CustomerAddressChanged`), so they don't call the customer service on every request. This improves availability and latency, at the cost of eventual consistency and duplicated data.

## Event sourcing (preview)

Instead of storing current state and publishing events as a side effect, store **only the events** and derive state from them. The service architecture module covers it with CQRS.

## Choreography pitfalls

- **Event chains** that nobody can see end to end. Keep an event catalogue (AsyncAPI), use correlation IDs and distributed tracing.
- **Hidden coupling**: consumers depending on internal details of events. Treat events as public APIs with versioning.
- **Cycles**: service A reacts to B's event, B reacts to A's. Use orchestration for complex workflows.

## Schema evolution

- Use a schema registry and compatibility rules (backward compatible: new consumers read old events; forward compatible: old consumers read new events).
- Add optional fields; never reuse or change the meaning of a field; for breaking changes publish a new event type or version (`OrderPlaced.v2`) and run both during migration.

## Interview template

"When an order is placed, the order service writes the order and an `OrderPlaced` row to its outbox in one transaction. Debezium streams the outbox to Kafka, keyed by order id. Payment, inventory, notification and analytics consume it independently in their own consumer groups; each handler is idempotent using the event id, retries with backoff and dead-letters after five attempts."
