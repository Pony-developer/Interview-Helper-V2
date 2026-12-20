A classic warm-up question: "How would you scale a web application from one user to ten million?" It tests whether you add components for a reason, in a sensible order. Here is the path, with the trigger for each step.

## Stage 0: one server

Web server, application and database on one machine. Fine for a prototype and the first thousands of users. Problems: no redundancy, and every component competes for the same CPU and memory.

## Stage 1: separate the database

Move the database to its own server (or a managed database service). Now each tier can be sized and tuned separately. Turn on automated backups.

**Trigger**: the app and the database fight for resources; you want backups and upgrades without touching the app.

## Stage 2: a load balancer and several app servers

Put two or more stateless application servers behind a load balancer. Move sessions to a shared store or signed tokens, uploads to object storage.

**Trigger**: one app server is the bottleneck, or you need zero-downtime deploys and tolerance of a server failure.

## Stage 3: database replication

Add a primary for writes and one or more **read replicas**. Route read-only queries to replicas. Add a standby in another zone for failover.

**Trigger**: reads dominate and the database CPU is high; you need the database to survive a machine or zone failure.

Watch out for **replication lag**: a user who just saved their profile may read stale data from a replica. Read your own writes from the primary for a short window, or route by session.

## Stage 4: caching

Put a cache (Redis, Memcached) in front of the database for hot reads: user profiles, product pages, computed results. Cache-aside is the usual pattern.

**Trigger**: the same data is read again and again; latency matters.

## Stage 5: CDN for static and cacheable content

Serve images, scripts, styles and videos from a CDN close to users. Cache whole public pages or API responses at the edge where possible.

**Trigger**: users far from your region, heavy static traffic, egress costs.

## Stage 6: asynchronous processing

Move slow or bursty work (emails, image resizing, reports, notifications, third-party calls) to a message queue and a pool of workers. The request returns quickly; workers scale independently.

**Trigger**: slow requests, traffic spikes, tasks that can be retried.

## Stage 7: multiple availability zones, then regions

Spread every tier across zones in one region. Later, for global latency or disaster recovery, add regions: start active-passive (standby region with replicated data), move to active-active only if you can handle the data consistency questions.

**Trigger**: availability targets above ~99.9%, global users, regulatory requirements.

## Stage 8: split the data

When one primary can't take all the writes or hold all the data:

- **Functional partitioning**: separate databases for separate domains (users, orders, catalogue), often as the system moves to services.
- **Sharding**: split one big table across many databases by a shard key (user id, tenant id).
- **Specialised stores**: a search engine for full-text search, a wide-column store for time series or feeds, a data warehouse for analytics.

**Trigger**: write throughput or data size beyond one well-tuned primary.

## Stage 9: decompose and automate

Split the monolith into services where team or scaling boundaries demand it, add observability (metrics, logs, traces), autoscaling, infrastructure as code and continuous delivery.

## The summary diagram

```text
Users ─► DNS ─► CDN (static, cached pages)
            └─► Load balancer ─► App servers (stateless, autoscaled, multi-AZ)
                                   ├─► Cache cluster
                                   ├─► Primary DB ─► replicas / standby (shards later)
                                   ├─► Object storage
                                   └─► Queue ─► Workers
```

## In the interview

Don't jump to stage 9. Start at the simplest design that meets the requirements, then say what breaks as load grows and which component fixes it. Interviewers want to see that each box has a reason.
