Replication keeps copies of the same data on several machines. You replicate for three reasons: **availability** (survive a machine or zone failure), **read scalability** (spread reads over replicas), and **latency** (put copies near users). Every replication scheme answers two questions: who accepts writes, and when is a write considered done?

## Single-leader (primary–replica)

One node, the **leader** (primary), accepts all writes and streams changes (its WAL or a logical log) to **followers** (replicas, secondaries). Reads can go to the leader or followers.

- The default in PostgreSQL, MySQL, SQL Server, MongoDB replica sets, Redis.
- Simple to reason about: there's one order of writes, so no write conflicts.
- Write throughput is limited to what the leader handles.
- Failover: when the leader dies, a follower is promoted (see the availability lecture for split brain and fencing).

## Synchronous versus asynchronous

| | Synchronous | Asynchronous |
| --- | --- | --- |
| Write acknowledged after | followers confirm | the leader alone persists it |
| Durability on leader failure | no loss | recent writes may be lost |
| Latency | adds a round trip to the slowest required follower | low |
| Availability | a slow or dead follower blocks writes | followers can lag without blocking |

The common compromise is **semi-synchronous**: one follower (often in another zone) is synchronous, the rest asynchronous. Cloud databases often replicate synchronously across zones within a region and asynchronously across regions.

## Replication lag and its anomalies

With asynchronous followers, reads from a replica can be stale (milliseconds normally, minutes under load). That causes visible bugs:

| Problem | Example | Fix |
| --- | --- | --- |
| Read-your-writes | user edits their profile, reloads, sees the old version | read the user's own data from the leader for a short time after they write, or track the write's log position and read from a replica that has caught up |
| Monotonic reads | refreshing shows a comment, then it disappears (a different, more stale replica) | pin a user's reads to one replica |
| Consistent prefix | a reply appears before the question | keep causally related writes in the same partition, or track causality |

Monitor lag and route traffic away from replicas that fall too far behind.

## Multi-leader

Several nodes accept writes (typically one leader per datacentre) and replicate to each other.

- **Pros**: local writes in each region (low latency), regions keep working when disconnected, tolerance of a region failure.
- **Cons**: **write conflicts**. Two regions modify the same record concurrently.

Conflict resolution options:

- **Last write wins (LWW)** by timestamp: simple, silently loses data, sensitive to clock skew.
- **Merge** application-specific (union of shopping cart items, max of counters).
- **CRDTs** (conflict-free replicated data types): counters, sets, maps and text designed to merge automatically.
- **Avoid conflicts**: route all writes for a given record to one "home" region.

Multi-leader also describes offline-first apps (each device is a leader) and collaborative editors.

## Leaderless (Dynamo-style)

Any replica accepts reads and writes; the client (or a coordinator) sends each write to N replicas and waits for W acknowledgements, and reads from R replicas, taking the newest version.

- If **W + R > N**, read and write sets overlap, so a read sees at least one up-to-date copy (e.g. N=3, W=2, R=2).
- Tune it: W=1 for fast writes, R=1 for fast reads, at the cost of freshness.
- Repair stale replicas with **read repair** (fix them during reads) and **anti-entropy** (background comparison using Merkle trees). **Hinted handoff** stores writes for a temporarily dead replica on another node.
- Used by Cassandra, ScyllaDB, Riak, DynamoDB (internally).

## Choosing

| Need | Choice |
| --- | --- |
| Strong consistency, simple ops, moderate writes | single leader + sync standby + async read replicas |
| Many writes, availability over consistency, multi-DC | leaderless (Cassandra) with tunable quorums |
| Low-latency writes in several regions, rare conflicts | multi-leader with conflict avoidance or CRDTs |
| Global strong consistency | consensus-based databases (Spanner, CockroachDB), paying cross-region latency on writes |

## Replication is not a backup

A `DELETE` without `WHERE` replicates to every follower in milliseconds. Keep point-in-time backups (snapshots + WAL archives), test restores, and consider delayed replicas for fast recovery from mistakes.
