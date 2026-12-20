Once data lives on more than one machine, the network can fail between them. What the system does then, and what its readers are allowed to see in normal times, are the core questions of distributed data.

## The CAP theorem

In the presence of a network **P**artition, a distributed data system must choose between:

- **C**onsistency (here: linearizability, every read sees the latest write), or
- **A**vailability (every request to a non-failed node gets a non-error response).

Partitions aren't optional in real networks, so the practical choice is **CP or AP during a partition**:

| | During a partition | Examples |
| --- | --- | --- |
| CP | the minority side refuses writes (and maybe reads) to stay consistent | ZooKeeper, etcd, Spanner, HBase, single-leader SQL with strict failover |
| AP | every side keeps serving, data diverges and is reconciled later | Cassandra, DynamoDB (default), Riak, CouchDB, DNS |

Common misreadings to avoid in interviews:

- CAP is not "pick two of three"; you can't give up P.
- "C" in CAP is not the "C" in ACID.
- Many systems are tunable per operation (Cassandra's consistency levels, DynamoDB's strongly consistent reads).

## PACELC

CAP only talks about partitions. **PACELC** adds the normal case: if **P**artitioned, choose **A** or **C**; **E**lse, choose **L**atency or **C**onsistency. Even without failures, waiting for replicas to agree costs latency.

- PA/EL: Cassandra, DynamoDB: available and fast, eventually consistent.
- PC/EC: Spanner, etcd, VoltDB: consistent, paying latency always.
- PA/EC or PC/EL hybrids exist (MongoDB defaults are often described as PA/EC).

## Consistency models

From strongest to weakest:

| Model | Guarantee | Cost |
| --- | --- | --- |
| Linearizability (strong) | the system behaves like a single copy; once a write is acknowledged, every later read sees it | coordination on every operation, unavailable on the minority side of a partition |
| Sequential | all nodes see operations in the same order, consistent with each client's order | still coordination |
| Causal | operations that are causally related (a reply after the question) are seen in order by everyone; concurrent ones may differ | track dependencies; available under partitions |
| Session guarantees | read-your-writes, monotonic reads, monotonic writes, writes-follow-reads for one client | per-session routing or tracking |
| Eventual | if writes stop, replicas converge eventually; meanwhile reads can return anything recent-ish | cheapest, most available |

**Strong eventual consistency** (CRDTs) adds that replicas that received the same updates are in the same state, with no conflicts to resolve.

## When do you need strong consistency?

- Uniqueness: usernames, seat or inventory allocation, idempotency keys.
- Leader election and locks: exactly one leader at a time.
- Money: balances must not go negative through concurrent spending.
- Coordination data: configuration, cluster membership, shard maps.

Much else tolerates eventual consistency: likes, view counts, feeds, search indexes, recommendations, analytics, profile pictures.

## Designing with mixed consistency

A single product can choose per feature. In a ticketing system, browsing events and seat maps can be eventually consistent (cached, replicated), while **the final seat reservation** goes through a strongly consistent store with a unique constraint or a conditional write. State this explicitly in interviews.

## Quorums

With N replicas, writes wait for W acknowledgements and reads query R replicas. If **W + R > N**, every read overlaps at least one replica with the latest write. Typical: N=3, W=2, R=2. Quorums alone aren't full linearizability (concurrent writes, sloppy quorums and failed writes complicate things), but they're the basis of tunable consistency in leaderless stores.

## Convergence and conflict resolution

AP systems must reconcile divergent replicas:

- **Last-write-wins** by timestamp: simple, loses concurrent updates.
- **Version vectors**: detect concurrent versions and keep both (siblings) for the application to merge.
- **CRDTs**: data types whose merges are commutative, associative and idempotent: G-counters, PN-counters, OR-sets, LWW-registers, sequence CRDTs for text.
- **Application merge**: union of shopping-cart items (and a separate "removed" set so deletes stick).

## The interview sentence

"For the like counter I'll accept eventual consistency: an AP store, increments aggregated asynchronously, a few seconds of staleness is invisible. For usernames I need linearizable uniqueness, so they go to a CP store with a unique constraint; if that store is unavailable, sign-up fails rather than risking duplicates."
