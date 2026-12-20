Two patterns that often travel together and are often over-applied. Knowing when they help, and what they cost, is what interviewers look for.

## CQRS: separate writes from reads

**Command Query Responsibility Segregation** splits the model into:

- a **write model** that handles commands ("place order", "cancel order"), enforces invariants and is normalised for correctness;
- one or more **read models** (projections) shaped exactly for the queries: a denormalised "order summary" table, a search index, a cache, a per-user feed.

Read models are updated from the write model's changes, usually asynchronously through events (so they're eventually consistent), sometimes in the same transaction.

```text
Command ─► Write model (validate, change state) ─► events ─► Projector ─► Read model(s) ◄─ Query
```

**When it helps**

- Reads and writes have very different shapes or scale (100:1 reads, complex dashboards, search).
- Several very different views of the same data (customer view, warehouse view, analytics).
- Combined with event sourcing.

**Costs**: more moving parts, eventual consistency between write and read (users may not see their change instantly; handle read-your-writes), and projection code to maintain and rebuild.

You don't need separate databases to apply the idea: a materialised view in the same database is "CQRS-lite".

## Event sourcing: store what happened

Instead of storing the **current state** and overwriting it, store the **sequence of events** that led to it; current state is a fold (left reduce) over the events.

```text
AccountOpened(owner=Ann) → MoneyDeposited(100) → MoneyWithdrawn(30)   ⇒ balance = 70
```

### How it works

- The **event store** is append-only, ordered per aggregate (stream), with an optimistic concurrency check: "append these events if the stream is still at version 7".
- To handle a command: load the aggregate's events, rebuild its state, **decide** (validate invariants), and append the new events.
- **Snapshots** (state at version N) avoid replaying thousands of events.
- **Projections** subscribe to the event stream to build read models (CQRS).

### Benefits

- Complete **audit trail** and history by construction: "why is the balance 70?" is answerable.
- **Temporal queries**: state as of any moment; debug by replaying.
- New read models can be built later from all past events.
- Natural fit for event-driven integration.

### Costs and pitfalls

- **Event schema evolution** forever: old events must stay readable (upcasting, versioned events).
- Events are immutable: fix mistakes with compensating events, and handle personal data deletion (GDPR) with crypto-shredding or separate storage of personal data.
- Queries across aggregates need projections; ad-hoc queries are harder.
- Steeper learning curve; easy to over-engineer.

### Where it fits

Domains where history matters and the business already thinks in events: accounting and ledgers, payments, order lifecycles, insurance claims, logistics tracking, collaborative editing. Avoid it for simple CRUD (user profiles, settings).

## Event sourcing is not event-driven architecture

Event sourcing is a **storage** pattern inside one service. Event-driven architecture is **communication** between services. Internal events of an event-sourced service shouldn't automatically become public integration events; publish curated domain events with stable contracts.

## Interview example

"The ledger service is event-sourced: each account is a stream of `Deposited`, `Withdrawn`, `TransferReserved`… events in an append-only store with optimistic concurrency, snapshots every 500 events. Projections build a balances table for fast reads and feed the statement service; auditors can reconstruct any balance at any date."
