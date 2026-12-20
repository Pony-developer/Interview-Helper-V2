Consistent hashing answers one question: how do you assign keys to a changing set of nodes so that adding or removing a node moves as few keys as possible? It's behind distributed caches, Dynamo-style databases (Cassandra, Riak, DynamoDB), CDNs and load balancers with affinity.

## The problem with modulo hashing

`node = hash(key) mod N` spreads keys evenly, but when N changes from 4 to 5, a key stays on the same node only if `hash mod 4 == hash mod 5`, which is true for about 1/5 of keys. **About 80% of keys move.** For a cache, that's a sudden flood of misses onto the database; for a database, a massive data migration.

## The ring

1. Imagine the hash space (e.g. 0 … 2³²−1) as a circle.
2. Hash each **node** (its name or address) to a point on the circle.
3. Hash each **key** to a point; walk clockwise to the first node point. That node owns the key.

When a node is **added**, it takes over only the keys between its point and the previous node's point; all other keys stay put. When a node is **removed**, only its keys move, to the next node clockwise. On average, adding the (N+1)-th node moves about **1/(N+1)** of the keys.

## Virtual nodes

With one point per node, the arcs between points are uneven, so some nodes own far more keys than others, and when a node dies its whole load lands on a single neighbour.

The fix: each physical node gets many points, **virtual nodes** (vnodes), e.g. 100–256, by hashing `"node-a#0"`, `"node-a#1"`…

- Load evens out statistically: many small arcs average out.
- A failed node's keys spread across many nodes instead of one.
- **Heterogeneous hardware**: give a bigger machine more vnodes, and it gets proportionally more keys.

## Lookup in code

Keep the vnode points in a sorted array. For a key, compute its hash and **binary search** for the first point ≥ hash, wrapping to index 0 at the end. That's O(log V) per lookup, where V is the number of vnodes. You'll implement exactly this in the practice.

## Replication on the ring

To keep N copies, store a key on the first N **distinct physical nodes** clockwise from its position (skip vnodes of a node already chosen). Dynamo-style systems call this the **preference list**. Rack- or zone-aware placement skips nodes in the same failure domain.

## Variants

- **Jump consistent hash**: maps a key to one of N numbered buckets with no ring and no memory, very fast and perfectly even, but buckets can only be added or removed at the end. Good for sharding storage with numbered shards.
- **Rendezvous (highest random weight) hashing**: for each key, score every node with `hash(key, node)` and pick the highest. Minimal movement like the ring, no vnodes needed, O(N) per lookup, simple. Good for small node sets (choosing a cache server among a few dozen).
- **Fixed partitions** (Redis Cluster's 16,384 slots, Kafka partitions): hash to a fixed slot, assign slots to nodes. Often simpler to operate than a ring.
- **Consistent hashing with bounded loads**: caps each node at (1+ε) × average load and spills over to the next node; used for load balancing with affinity.

## Where it shows up in interviews

- Distributing keys across cache servers ("design a distributed cache").
- Partitioning in a key-value store ("design Dynamo").
- Sticky routing: the same user or the same object goes to the same server for cache locality.
- Sharding WebSocket connections or chat rooms across servers.

## What to say

"I'll partition keys with consistent hashing using ~200 virtual nodes per server, so that adding a server moves only about 1/N of the keys and the load of a failed server spreads evenly. Each key is replicated to the next three distinct servers on the ring, in different zones."
