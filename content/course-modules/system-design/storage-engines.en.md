You don't need to write a database, but knowing how one stores data explains why some workloads are fast and others crawl, why indexes cost writes, and why Cassandra and PostgreSQL behave so differently.

## The write-ahead log

Every durable database first appends a change to a **write-ahead log (WAL)** (a.k.a. redo log, commit log, journal) on disk, then acknowledges the write, and applies it to data files later. Appending sequentially is fast, and after a crash the database replays the log to recover.

The same log feeds **replication** (followers replay it) and **change data capture** (Debezium reads it to publish change events). "The log is the database" is a useful mental model.

## Indexes

Without an index, finding rows means scanning the whole table: O(n). An index is an extra data structure that maps values to row locations: O(log n) lookups.

- **Primary / clustered index**: the table itself is stored in key order (InnoDB, SQL Server clustered index).
- **Secondary index**: a separate structure from a column's values to the primary key or row location.
- **Composite index** on `(a, b)` serves queries on `a` and on `a + b`, but not on `b` alone (the leftmost-prefix rule). Order columns by equality first, then range.
- **Covering index**: contains every column the query needs, so the table isn't touched.

Every index speeds up some reads and slows **every** write (each insert updates every index) and uses storage. Index for your real queries; check plans with `EXPLAIN`.

## B-trees

The default index structure in relational databases.

- A balanced tree of fixed-size **pages** (e.g. 8–16 KB). Each page holds many keys, so the tree is shallow: 3–4 levels cover billions of rows.
- Lookups and range scans are fast and predictable.
- Updates modify pages **in place**: a write may touch several random pages (plus the WAL). Page splits happen when pages fill up.
- Great for read-heavy and mixed workloads, transactions and range queries.

## LSM-trees

Log-structured merge-trees power Cassandra, ScyllaDB, RocksDB, LevelDB, HBase, and many newer stores.

1. Writes go to the WAL and an in-memory sorted structure, the **memtable**.
2. When the memtable is full, it's written to disk as an immutable sorted file, an **SSTable** (sorted string table). This is a fast sequential write.
3. Reads check the memtable, then SSTables from newest to oldest. **Bloom filters** per SSTable skip files that certainly don't contain the key; sparse indexes find the position inside a file.
4. **Deletes** write a **tombstone**; the old value disappears only during compaction.
5. **Compaction** merges SSTables in the background, keeping the newest value of each key and dropping overwritten values and tombstones. Strategies: size-tiered (write-friendly) and leveled (read-friendly).

## B-tree versus LSM-tree

| | B-tree | LSM-tree |
| --- | --- | --- |
| Writes | in-place, random I/O | sequential, very high throughput |
| Reads | predictable, one tree | may check several files (Bloom filters help) |
| Space | fragmentation in pages | old versions until compaction |
| Amplification | write amplification from page writes | write amplification from compaction; read amplification |
| Typical | PostgreSQL, MySQL, SQL Server | Cassandra, RocksDB, HBase, ScyllaDB |
| Best for | OLTP, mixed reads/writes, range queries | write-heavy ingestion, time series, huge datasets |

## Row stores versus column stores

- **Row-oriented** storage keeps a row's columns together: perfect for "fetch this order" (OLTP).
- **Column-oriented** storage keeps each column together: perfect for "sum `amount` over 2 billion rows grouped by country" (OLAP). It reads only the columns needed and compresses superbly (similar values next to each other). Examples: ClickHouse, BigQuery, Snowflake, Redshift, Parquet files.

## Other storage structures

- **Hash indexes**: O(1) point lookups, no range queries (Bitcask, in-memory stores).
- **Inverted indexes**: term → list of documents, the heart of search engines.
- **Spatial indexes** (R-trees, geohashes) for geographic queries.
- **In-memory databases** (Redis, VoltDB) avoid disk on the read path and persist through logs and snapshots.

## What to say in an interview

"Messages are append-heavy and read by conversation and time, so I'd use a wide-column store on an LSM engine: writes are sequential and cheap, and the clustering key keeps each conversation sorted. User accounts and billing stay in PostgreSQL, where B-tree indexes and transactions fit."
