Replication copies all data to every node; it doesn't help when the data is too big for one machine or the writes too many for one leader. **Partitioning** (sharding) splits the data so each node owns a subset. Usually you combine both: each partition is replicated.

## Choosing the partition key

The **partition key** decides which shard holds a record. A good key:

- spreads data **and** load evenly;
- keeps data that's queried together on the same shard (so most queries touch one shard);
- doesn't change over time (moving a record between shards is expensive).

| Domain | Good key | Why |
| --- | --- | --- |
| Multi-tenant SaaS | tenant_id | queries stay within a tenant; isolation |
| Social app | user_id | a user's posts, settings, feed live together |
| Chat | conversation_id | messages of a conversation together, sorted by time |
| IoT / metrics | device_id (+ time bucket) | spreads devices; bucketing bounds partition size |
| Orders | customer_id | "my orders" is one shard; "all orders today" isn't |

## Strategies

**Range partitioning**: each shard owns a contiguous key range (`A–F`, `G–M`…, or date ranges).

- Range scans are efficient (keys are sorted).
- Risk of hot spots: sequential keys (timestamps, auto-increment IDs) send all new writes to the last range.
- Used by HBase, Bigtable, Spanner, CockroachDB, MongoDB (ranged).

**Hash partitioning**: shard = f(hash(key)).

- Even spread, even for sequential keys.
- Range queries must ask every shard.
- `hash(key) mod N` is simple, but changing N moves almost every key. Use **consistent hashing** or a fixed number of logical partitions instead (next lecture).

**Directory (lookup) based**: a lookup service maps each key (or tenant) to a shard.

- Maximum flexibility: move a big tenant to its own shard, place tenants by region.
- The directory is an extra dependency; cache it aggressively.

**Composite keys**: hash on one part, sort by another. Cassandra's `PRIMARY KEY ((user_id), created_at)` puts a user's rows on one partition, sorted by time.

## Fixed logical partitions

A practical approach: create many more partitions than nodes (e.g. 1,024 partitions on 8 nodes) and assign partitions to nodes. Adding a node moves whole partitions, not individual keys, and the key → partition mapping never changes. Kafka, Elasticsearch, Couchbase, Redis Cluster (16,384 hash slots) and many others work this way.

## Hot spots

Even a good key can be skewed: one celebrity user, one giant tenant, one viral product.

- **Split the hot key**: add a suffix (`post:42#0…#9`) to spread writes over 10 partitions, and read all 10 (fan-in) when needed.
- **Dedicated shards** for known whales (a directory makes this easy).
- **Caching** for hot reads.
- **Time bucketing**: `(sensor_id, day)` instead of `sensor_id`, so a partition doesn't grow forever.

## Secondary indexes on sharded data

Querying by something other than the partition key ("find users by email") needs an index:

- **Local (document-partitioned) index**: each shard indexes its own data. Writes are local, but queries **scatter-gather** to every shard.
- **Global (term-partitioned) index**: the index itself is partitioned by the indexed value (`email`). Reads hit one index shard, but each write updates a remote index shard, usually asynchronously.

## Rebalancing

When you add nodes, data must move without downtime:

- Move partitions in the background, throttled; keep serving from the old owner until the new one has caught up, then switch ownership atomically.
- Automatic rebalancing is convenient but dangerous during an incident (moving data adds load to already struggling nodes). Many teams prefer automated plans with human approval.

## Request routing

How does a request find its shard?

1. **Any node forwards** to the right one (Cassandra coordinators, Redis Cluster redirects).
2. **A routing tier** (proxy) knows the map (Vitess, MongoDB mongos, Citus coordinator).
3. **Smart clients** hold the map and connect directly.

The map itself is usually kept in a consensus store (ZooKeeper, etcd) or gossiped between nodes.

## The costs of sharding

- Cross-shard queries and joins become scatter-gather or impossible.
- Cross-shard transactions need two-phase commit or sagas.
- Unique constraints across shards need a global index or a dedicated service.
- Operations get harder: backups, schema migrations, monitoring per shard.

So shard late, for a clear reason (data size or write throughput beyond one well-tuned node), and choose the key from your most important queries.
