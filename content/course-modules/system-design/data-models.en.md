"SQL or NoSQL?" is one of the most common design questions, and "it depends" is only the start of a good answer. The choice follows from the shape of the data, the access patterns, and the consistency and scale requirements.

## Relational databases

Data lives in tables with a fixed schema; relationships are expressed with foreign keys and assembled with joins. SQL lets you ask questions nobody planned for.

- **Strengths**: ACID transactions, constraints (unique, foreign key, check) that protect data integrity, powerful ad-hoc queries, mature tooling, decades of operational knowledge.
- **Weaknesses**: scaling writes beyond one primary needs sharding, which the database often doesn't do for you; schema changes on huge tables need care; object-relational mismatch.
- **Examples**: PostgreSQL, MySQL, SQL Server, Oracle; distributed SQL ("NewSQL") such as CockroachDB, Spanner, YugabyteDB scales horizontally with transactions.

Relational is the **default** for business data: users, orders, payments, inventory. Choose something else for a reason.

## NoSQL families

| Model | Data shape | Strengths | Examples | Typical uses |
| --- | --- | --- | --- | --- |
| Key-value | opaque value by key | extremely fast, simple, easy to partition | Redis, DynamoDB, Riak | sessions, caches, carts, feature flags |
| Document | JSON-like documents, nested | flexible schema, data read together stored together | MongoDB, Couchbase, Cosmos DB | catalogues, profiles, content |
| Wide-column | rows with many columns, grouped by partition key, sorted by clustering key | huge write throughput, linear scale, multi-DC | Cassandra, ScyllaDB, HBase, Bigtable | time series, feeds, messages, IoT |
| Graph | nodes and edges | traversals of many hops | Neo4j, Neptune | social graphs, fraud rings, recommendations |
| Time series | timestamped measurements | compression, downsampling, time windows | InfluxDB, TimescaleDB, Prometheus | metrics, sensor data |
| Search | inverted index of documents | full-text, relevance, facets | Elasticsearch, OpenSearch | search, log analytics |

"NoSQL" isn't one thing. Each family is optimised for particular access patterns and gives up something general (joins, ad-hoc queries, multi-item transactions) in exchange.

## Modelling by access pattern

Relational modelling starts from entities and normalises them; you query however you like. NoSQL modelling often starts from the **queries**: you design the keys so each important query reads one partition.

Example: messages in a chat, wide-column style:

```text
Table messages_by_conversation
  partition key:  conversation_id
  clustering key: message_id (time-ordered, descending)
  columns:        sender_id, body, created_at
Query: latest 50 messages of a conversation → one partition, already sorted.
```

If you also need "all messages by a user", you create a **second table** keyed by user and write to both (denormalisation). Storage is cheap; cross-partition queries are not.

## Normalisation versus denormalisation

- **Normalised**: each fact in one place; updates are simple and consistent; reads need joins.
- **Denormalised**: data duplicated where it's read; reads are fast and simple; writes must update several copies, and copies can diverge.

Read-heavy systems denormalise deliberately: precomputed feeds, counters stored on the post, materialised views. Keep a single **source of truth** and derive the rest.

## Schema: on write or on read

Relational databases enforce the schema on write. Document stores accept any shape (schema on read), which speeds iteration but moves validation into code. In practice you still have a schema; you just maintain it in the application. Use JSON columns in PostgreSQL to get both.

## Choosing: a checklist

1. **Do you need multi-row transactions and constraints?** Money, inventory, bookings → relational (or distributed SQL).
2. **Are the access patterns known and simple, with huge scale?** Key-value or wide-column.
3. **Is the data naturally hierarchical and read as a unit?** Documents.
4. **Are relationships the point (multi-hop queries)?** Graph.
5. **Is it append-only, timestamped data queried by time range?** Time series or wide-column.
6. **Do you need ad-hoc analytics?** A data warehouse, fed from the operational stores.
7. **What does the team know how to run?** Operational experience is a real requirement.

## Polyglot persistence

Large systems use several stores, each for what it does best: PostgreSQL for orders, Redis for sessions and counters, Elasticsearch for search, object storage for media, a warehouse for analytics. The price is keeping them in sync, usually through events or change data capture from the source of truth.
