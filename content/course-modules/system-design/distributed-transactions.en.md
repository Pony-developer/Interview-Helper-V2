"Place an order" might mean: charge the card (payment service), reserve stock (inventory service), create the order (order service), schedule delivery (shipping service). Each service has its own database. How do you keep them consistent when any step can fail?

## Two-phase commit (2PC)

A coordinator runs an atomic commit across participants:

1. **Prepare**: the coordinator asks every participant "can you commit?". Each one does the work, writes it durably, holds its locks and votes yes or no.
2. **Commit / abort**: if all voted yes, the coordinator logs "commit" and tells everyone to commit; otherwise it tells everyone to abort.

Problems:

- **Blocking**: if the coordinator crashes after participants voted yes, they must hold locks until it comes back; they can't decide alone.
- **Latency and throughput**: two round trips and locks held across the network.
- **Availability**: every participant must be up; the slowest one sets the pace.
- **Support**: many modern systems (message brokers, NoSQL stores, SaaS APIs) don't support XA/2PC at all.

2PC (and consensus-based variants such as Spanner's, which replicate the coordinator to remove the blocking problem) is used **inside** databases and in tightly coupled systems. Between microservices it's usually avoided.

## Sagas

A saga splits a business transaction into a sequence of **local transactions**, each in one service. If a step fails, the saga runs **compensating transactions** for the steps already done, in reverse order.

```text
1. Order service:      create order (PENDING)          ↩ cancel order
2. Payment service:    charge card                     ↩ refund
3. Inventory service:  reserve items                   ↩ release items
4. Shipping service:   schedule delivery               ↩ cancel delivery
5. Order service:      mark order CONFIRMED
```

If step 3 fails (out of stock), run: refund (↩2), cancel order (↩1).

### Choreography versus orchestration

| | Choreography | Orchestration |
| --- | --- | --- |
| How | each service reacts to events and emits its own ("PaymentCompleted" → inventory reserves) | a central orchestrator tells each service what to do and tracks state |
| Pros | loose coupling, no central component | the flow is explicit in one place, easier to change, monitor and debug |
| Cons | the flow is implicit and spread out; cyclic dependencies; hard to see the state of one order | the orchestrator is extra infrastructure; risk of putting too much logic in it |
| Tools | Kafka/RabbitMQ events | Temporal, AWS Step Functions, Azure Durable Functions, Camunda, a custom state machine |

For more than three or four steps, orchestration is usually easier to live with.

### Designing sagas well

- **Compensations are business actions**, not rollbacks: a refund appears on the statement, an email may already be sent. Some steps can't be undone; put them last (**pivot** step), after which the saga only moves forward with retries.
- **Isolation is missing**: other transactions can see intermediate states (an order PENDING, stock reserved but not yet paid). Use semantic locks (status fields like PENDING), reread values before acting, and design for it.
- **Every step and compensation must be idempotent and retryable**: messages are delivered at least once.
- **Persist saga state** so it survives crashes; time out stuck sagas and alert.

## Reliable messaging: the outbox pattern

A service often must update its database **and** publish an event. Doing both separately risks a dual-write bug: the DB commit succeeds but publishing fails (or vice versa).

**Transactional outbox**: in the same database transaction as the business change, insert the event into an `outbox` table. A relay process (polling, or change data capture such as Debezium reading the WAL) publishes outbox rows to the broker and marks them sent. Delivery is at least once, so consumers deduplicate. The messaging module covers this in detail.

## Other techniques

- **Try-Confirm/Cancel (TCC)**: each participant offers a reservation API (try: hold the funds/seat with a timeout), then confirm or cancel. Like 2PC at the business level, without database locks.
- **Idempotency keys** on every operation, so retries after timeouts don't double-charge.
- **Reconciliation**: periodic jobs that compare systems (payments versus orders, ledger versus bank statement) and fix or flag mismatches. Every serious money system has them.
- **Avoid distribution**: if two pieces of data must change atomically all the time, maybe they belong in the same service and database.

## The interview summary

"Order, payment and inventory are separate services, so I won't use 2PC. I'll run an orchestrated saga: create the order as PENDING, charge with an idempotency key, reserve stock, then confirm; on failure the orchestrator runs compensations (refund, release). Services publish events through a transactional outbox, consumers are idempotent, and a nightly reconciliation catches anything that slipped through."
