Scalability is the ability to handle more load by adding resources. "Load" can mean requests per second, concurrent users, data volume or the complexity of queries, so always say which one you're scaling for.

## Vertical scaling (scale up)

Give the machine more CPU, memory, faster disks.

- **Pros**: no code changes, no distributed-systems problems, strong consistency stays easy. A single modern server with 64+ cores and a terabyte of RAM handles a lot.
- **Cons**: a hard ceiling, cost grows faster than capacity at the top end, upgrades often need downtime, and the machine is still a **single point of failure**.

Vertical scaling is a perfectly good first step, and for databases it's often the right one for a long time.

## Horizontal scaling (scale out)

Add more machines and spread the work.

- **Pros**: near-linear growth, tolerance of machine failures, commodity hardware, autoscaling with demand.
- **Cons**: you need load balancing, state must live somewhere shared, and you inherit the problems of distributed systems: partial failures, consistency, coordination.

## Stateless services: the key enabler

A service is **stateless** if any instance can handle any request because nothing about the client is kept in the instance's memory between requests. Then scaling is just "add instances behind the load balancer".

Where does the state go?

| State | Where it lives |
| --- | --- |
| Sessions | a signed token (JWT) on the client, or a shared store (Redis) |
| Uploaded files | object storage (S3, Azure Blob), not the local disk |
| Caches | a distributed cache, or local caches that may be lost at any time |
| Business data | databases |
| Background jobs | a queue, not an in-memory list |

**Sticky sessions** (the load balancer sends a user to the same server) are a workaround for stateful servers. They make balancing uneven and lose sessions when a server dies. Prefer externalised state.

## Scaling the other tiers

- **Web/app tier**: stateless instances + load balancer + autoscaling on CPU, request rate or queue length.
- **Cache tier**: shard keys across nodes (consistent hashing), replicate for availability.
- **Database tier**: the hard part. In order of effort: optimise queries and indexes → scale up → read replicas → caching → split by function (separate databases per service) → shard (partition the data across many databases).
- **Async work**: move slow tasks to queues and workers; scale workers by queue depth.
- **Static content**: CDN.

## Autoscaling

Autoscaling adds and removes instances based on metrics.

- Scale on a metric that tracks load: CPU, requests per instance, queue depth, latency.
- Instances need time to start (seconds for containers, minutes for VMs); keep headroom, or scale on a predictive schedule for known peaks.
- Scale in slowly (cool-down) to avoid flapping, and drain connections before removing an instance.
- Autoscaling doesn't help if the bottleneck is downstream: adding app servers to an overloaded database makes things worse.

## Performance versus scalability

A **performance** problem: the system is slow for one user. A **scalability** problem: it's fast for one user but slow under load. They need different fixes: profiling and better algorithms for the first; removing contention, sharing less and distributing work for the second.

## Common bottlenecks

- A single database taking all writes.
- Hot keys: one celebrity's profile, one popular product.
- Locks and shared counters.
- Chatty synchronous calls between services (latency adds up).
- Fan-out: one action triggering thousands of writes.
- Limits of a single network link, a single queue partition, or a third-party API.

## Amdahl's law in one sentence

If 10% of the work is inherently serial, no number of machines makes the whole thing more than 10× faster. Find and shrink the serial parts.
