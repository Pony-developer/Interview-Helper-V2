Messages cross networks that drop packets, processes that crash mid-way, and brokers that fail over. Every messaging design must state what happens when a message is lost, duplicated or reordered.

## Delivery guarantees

| Guarantee | Meaning | How | Risk |
| --- | --- | --- | --- |
| At most once | delivered 0 or 1 times | acknowledge (commit the offset) **before** processing | messages lost on a crash |
| At least once | delivered 1 or more times | acknowledge **after** processing; retry on failure | duplicates |
| Exactly once | effect applied once | at-least-once **plus** idempotent processing (or transactional processing inside one system) | complexity |

"Exactly-once delivery" over an unreliable network isn't possible in general. What systems actually offer is **exactly-once processing (effects)**: Kafka transactions give it for read-process-write pipelines that stay inside Kafka; for side effects outside (a database, an email, a payment), you need idempotency.

The default choice for business events: **at-least-once delivery + idempotent consumers**.

## Making consumers idempotent

1. **Natural idempotency**: "set status to SHIPPED", "upsert user 42 with these fields" can be repeated safely. "Add 10 to the balance" can't.
2. **Deduplication by message ID**: store processed IDs and skip repeats. Do it **in the same transaction** as the effect (e.g. insert into `processed_messages(id)` with a unique constraint plus the business update), otherwise a crash between the two breaks it. Keep IDs for longer than the maximum redelivery window.
3. **Versions / sequence numbers**: each update carries the entity's version; apply only if newer than what you have. This also handles reordering.
4. **Idempotency keys for downstream calls**: when the consumer calls a payment API, pass a key derived from the message ID so a retry doesn't charge twice.

## Retries

- **Immediate retries** fix blips; **delayed retries with exponential backoff and jitter** (1 s, 2 s, 4 s… ± random) fix short outages without hammering the dependency.
- Cap the attempts. After N failures, move the message to a **dead-letter queue (DLQ)**: it stops blocking the queue, can be inspected, fixed and replayed. Alert on DLQ growth.
- Distinguish **transient** errors (timeouts, 503) from **permanent** ones (validation error, unknown customer): don't retry permanent errors; dead-letter them immediately.
- A **poison message** (one that always crashes the consumer) must not stall the partition forever. Catch errors per message.

## Ordering

- A queue with competing consumers and retries **doesn't preserve order**.
- Kafka preserves order **per partition**; use a key (order id, account id) so related events share a partition. Retrying in place blocks the partition; sending failures to a retry topic loses strict order for that key.
- Options when order matters:
  - process each key sequentially (partition by key, single consumer per partition, retry in place with a cap);
  - make handlers tolerant: carry versions/timestamps and ignore stale updates;
  - design state transitions so out-of-order events are rejected and retried later ("can't ship before paid").

## Acknowledgement timing

```text
receive → process → commit DB transaction → ack message      (at least once: crash before ack ⇒ redelivery)
receive → ack message → process                               (at most once: crash after ack ⇒ lost)
```

For SQS-style queues, the **visibility timeout** must exceed processing time, or another consumer receives the message while the first is still working. Extend it for long jobs (heartbeat).

## Producer side

- A producer that times out and retries may publish **duplicates**; enable idempotent producers (Kafka `enable.idempotence`) and include a stable message ID.
- Use `acks=all` (or the broker's equivalent) for important events so a broker failure right after the write doesn't lose them.
- Publishing after a database commit is a **dual write**; use the transactional outbox (next lecture).

## Message design

- Include: a unique `id`, `type`, `version` (schema), `occurredAt`, the entity key, a `correlationId`/trace context.
- **Event** (something happened, past tense: `OrderPlaced`) versus **command** (do something: `ChargeCard`). Events have many consumers and don't expect a reply; commands have one handler.
- **Fat events** (full state) let consumers work without calling back; **thin events** (id only) require a lookup but avoid stale or oversized payloads.
- Evolve schemas compatibly (add optional fields), use a **schema registry** (Avro, Protobuf, JSON Schema) to enforce it.

## Checklist for an interview

- Delivery: at least once. Consumers: idempotent via dedup table or versions.
- Retries: exponential backoff with jitter, max attempts, DLQ with alerting and replay tooling.
- Ordering: partition by entity key where needed; handlers tolerate reordering.
- Monitoring: consumer lag, oldest message age, error rate, DLQ size.
