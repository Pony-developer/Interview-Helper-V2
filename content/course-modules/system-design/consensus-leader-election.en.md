Many parts of a distributed system need several machines to **agree**: who is the leader, which write comes next in the log, who holds a lock, what the current configuration is. Consensus algorithms make a group of nodes agree on values even when some of them crash or the network misbehaves.

## What consensus provides

- **Agreement**: all correct nodes decide the same value.
- **Validity**: the decided value was proposed by someone.
- **Termination**: correct nodes eventually decide (as long as a majority is reachable).

From this you can build a **replicated log**: every node applies the same commands in the same order, so they all end up in the same state (**state machine replication**). That's how etcd, ZooKeeper, Consul, CockroachDB ranges, Kafka's KRaft metadata and many others keep critical state consistent.

## Majorities (quorums)

A cluster of **2f + 1** nodes tolerates **f** failures: decisions need a majority (f + 1), and any two majorities overlap in at least one node, which prevents two conflicting decisions.

| Nodes | Majority | Failures tolerated |
| --- | --- | --- |
| 3 | 2 | 1 |
| 5 | 3 | 2 |
| 7 | 4 | 3 |

Even numbers don't help (4 nodes still tolerate only 1 failure) and more nodes make every write slower, so 3 or 5 is typical. Spread them across zones.

## Raft in five minutes

Raft was designed to be understandable; it's the algorithm to describe in interviews.

1. **Roles**: each node is a follower, candidate or leader. Time is divided into **terms**, numbered upwards.
2. **Leader election**: followers expect heartbeats from the leader. If none arrive within a randomised election timeout (e.g. 150–300 ms), a follower becomes a candidate, increments the term and asks for votes. Each node votes once per term, only for a candidate whose log is at least as up to date as its own. A majority of votes makes it leader. Randomised timeouts make split votes rare.
3. **Log replication**: clients send commands to the leader, which appends them to its log and replicates to followers. Once a majority stores an entry, it's **committed**; the leader applies it and tells followers to apply it too.
4. **Safety**: a newly elected leader always has all committed entries (thanks to the voting rule), so committed data is never lost. Followers with conflicting uncommitted entries are overwritten by the leader's log.
5. **Stale leaders**: a leader cut off from the majority can't commit anything. When it sees a higher term, it steps down.

Paxos (and Multi-Paxos) solves the same problem and came first; Zab powers ZooKeeper. In interviews it's enough to say "a Raft/Paxos-based coordination service" and explain majorities.

## Coordination services

You rarely implement consensus yourself; you use a service built on it:

- **etcd** (Kubernetes' brain), **ZooKeeper** (Kafka before KRaft, HBase, Hadoop), **Consul**.
- Typical uses: leader election, distributed locks with leases, service discovery, configuration, cluster membership, shard maps, barriers.
- They store **small, critical** data, not your business data, and handle thousands, not millions, of writes per second.

## Leader election in applications

Pattern: candidates try to create a key such as `/services/scheduler/leader` with a **lease** (TTL) in etcd or ZooKeeper; the winner becomes leader and renews the lease while healthy; the others watch the key and try again when it disappears. Cloud alternatives: a lease row in a database with a conditional update, or a blob lease in Azure Storage.

## Locks and fencing tokens

A distributed lock with a lease has a classic flaw: the holder pauses (GC, network delay) longer than the lease, the lock expires, another node takes it, and the first one wakes up and writes anyway.

**Fencing tokens** fix it: every time the lock is granted, the lock service returns a monotonically increasing number. The protected resource (storage, database) remembers the highest token it has seen and **rejects** writes with a lower one. ZooKeeper's zxid or etcd's revision can serve as tokens.

Also ask whether you need a lock at all: a conditional write ("update only if version = 7"), a unique constraint or a single-partition queue often does the job with fewer failure modes. Redis-based locks (Redlock) are fine for efficiency (avoiding duplicate work) but debated for correctness.

## FLP and practical limits

The FLP result says no deterministic algorithm can guarantee consensus in a fully asynchronous network if even one node may crash. Practical algorithms rely on timeouts: they're always **safe** (never decide inconsistently) but may stall (no progress) while the network is unstable.

## Byzantine faults

Raft and Paxos assume nodes may crash but don't lie. If nodes can be malicious (blockchains, some aerospace systems), you need Byzantine fault-tolerant protocols (PBFT and descendants), which need 3f + 1 nodes and are much more expensive. Normal datacentre systems don't need them.

## Interview checklist

- Name what needs agreement: leader, configuration, lock, log order.
- Use an existing coordination service; size it to 3 or 5 nodes across zones.
- Mention leases + fencing tokens for locks, randomised timeouts for elections, and majorities for tolerance.
- Keep business data out of the coordination service.
