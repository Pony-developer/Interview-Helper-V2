Beyond the main database, most designs need a few specialised stores. Knowing what each is for, and how data flows into it, lets you draw the storage layer confidently.

## Object (blob) storage

Amazon S3, Azure Blob Storage, Google Cloud Storage, MinIO.

- Stores **immutable objects** (files) by key in buckets, from bytes to terabytes each; practically unlimited capacity.
- Very high durability (often "eleven nines") through replication or erasure coding across devices and zones.
- Cheap per GB, with storage tiers (hot, cool, archive) and lifecycle rules that move old data to cheaper tiers.
- Accessed over HTTP; works with CDNs; supports multipart uploads for big files and **pre-signed URLs**.

**The standard pattern**: bytes in object storage, metadata (owner, size, content type, object key, status) in a database. Clients upload **directly** to storage with a pre-signed URL so the bytes never pass through your app servers:

```text
1. Client → API: "I want to upload photo.jpg (3 MB)"
2. API → DB: create record {id, status: pending}; API → client: pre-signed PUT URL
3. Client → object storage: PUT bytes
4. Storage → event (queue) → worker: validate, create thumbnails, mark record ready
```

Object storage is not a file system: no in-place edits, listing is slow, and per-request costs add up for millions of tiny objects.

## Block and file storage

- **Block storage** (EBS, managed disks): raw volumes attached to one VM; databases run on it.
- **File storage** (NFS, EFS, Azure Files): shared file systems; useful for legacy apps that need a shared directory.

## Search engines

Elasticsearch, OpenSearch, Solr, plus search built into some databases.

- Built on **inverted indexes**: for each term, the list of documents containing it.
- Full-text search with analysers (lowercasing, stemming, synonyms), fuzzy matching for typos, relevance ranking (BM25), facets and aggregations, geo queries.
- Near-real-time (a refresh interval of ~1 s) and eventually consistent with the source.
- **Not** the source of truth: feed it from the database through change events (CDC or an outbox), and be able to **rebuild the index** from the source.

## Time-series databases

InfluxDB, TimescaleDB, Prometheus, VictoriaMetrics, Druid.

- Optimised for appending timestamped points and querying by time range with aggregation.
- Compression (delta encoding), **downsampling** (keep per-second data for a week, per-minute for a year), and retention policies.
- Watch **cardinality**: every distinct label combination is a separate series.

## Data warehouses and lakes

- A **data warehouse** (Snowflake, BigQuery, Redshift, Synapse, ClickHouse) is a column-oriented store for analytics: huge scans and aggregations, SQL, separate from production.
- A **data lake** stores raw files (Parquet, JSON, logs) in object storage; query engines (Spark, Trino, Athena) read them. A **lakehouse** adds tables and transactions on top (Delta Lake, Iceberg, Hudi).
- Data arrives through **ETL/ELT** batch jobs or streaming pipelines (Kafka → stream processor → warehouse).

OLTP versus OLAP:

| | OLTP (operational) | OLAP (analytical) |
| --- | --- | --- |
| Queries | many small reads/writes by key | few huge scans and aggregations |
| Users | the application | analysts, dashboards, ML |
| Storage | row-oriented, normalised | column-oriented, denormalised (star schema) |
| Freshness | real time | minutes to a day |

## Caches and in-memory stores

Redis and friends, covered in the caching module. Remember: Redis is often used as a primary store for small, fast data (sessions, rate limits, leaderboards, queues), with persistence and replication configured accordingly.

## Ledgers and immutable logs

For audit-heavy domains (payments, compliance), an append-only log of events with no updates or deletes is the source of truth; balances are derived. Kafka with long retention, an append-only table, or a ledger database.

## Putting it together

A typical e-commerce storage layer:

| Data | Store |
| --- | --- |
| Users, orders, payments, inventory | PostgreSQL (sharded by customer later) |
| Product catalogue (rich, varying attributes) | document store or PostgreSQL JSONB |
| Product search | Elasticsearch fed by CDC |
| Images, invoices (PDF) | object storage + CDN |
| Sessions, carts, rate limits | Redis |
| Clickstream, metrics | Kafka → time-series DB / warehouse |
| Reporting | data warehouse |

The interview point isn't to name many products. It's to say **why** each kind of data lives where it does and how the copies stay in sync.
