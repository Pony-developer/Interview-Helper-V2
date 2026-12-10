An application can be recreated in a minute. A database can't, so it's where a DevOps engineer is most careful.

## Managed or your own?

| | Managed (RDS, Azure SQL, Cloud SQL) | Your own |
| --- | --- | --- |
| Backups, patches, failover | included | your job |
| Price | higher | lower, if your time is free |
| Control | limited | full |

The default answer is **managed**. You need a strong reason to run your own.

## Replication

```text
            writes                        reads
 application ─────► PRIMARY ──WAL──► REPLICA ─────► reports
```

- **Asynchronous**: the primary doesn't wait. Fast, but the last moments may be lost in a crash, and the replica lags.
- **Synchronous**: waits for the replica. Nothing is lost, writes are slower.

**Replication lag** explains a mysterious bug: a user saves a profile, the page reads from the replica and shows the old data. Solution: read your own writes from the primary.

**Failover**: the replica becomes the primary. Dangerous if the old primary is alive: two primaries accept writes (**split brain**). That's why a majority vote (quorum) is needed.

## Connections run out

Each PostgreSQL connection is a process taking several megabytes. Fifty pods with a pool of 20 want 1,000 connections, while the limit is usually 100–200:

> FATAL: sorry, too many clients already

Solution: a **connection pooler** (PgBouncer, RDS Proxy) between the application and the database. And count: `pods × pool size < max_connections`. Remember autoscaling: HPA adds pods precisely when the load is highest.

## What to monitor

| Metric | Trouble sign |
| --- | --- |
| Connections | above 80 % of the limit |
| Replication lag | seconds and growing |
| Disk | will be full in a day |
| Cache hit ratio | below 99 % |
| Slow queries | `pg_stat_statements` |
| Locks | queries waiting for minutes |
| Transaction age | autovacuum can't keep up |

```sql
-- what's running and who's waiting for whom?
SELECT pid, state, wait_event_type, now() - query_start AS duration,
       pg_blocking_pids(pid) AS blocked_by, left(query, 60) AS query
FROM pg_stat_activity
WHERE state <> 'idle' ORDER BY duration DESC;
```

A dangerous state is **`idle in transaction`**: somebody opened a transaction and forgot it. It holds locks and prevents cleaning. Set `idle_in_transaction_session_timeout`.

## Rights

- The application doesn't work as the owner of the tables: only `SELECT, INSERT, UPDATE, DELETE`.
- Migrations run under a separate account.
- Analysts read from a replica with `SELECT` rights.
- People enter through a bastion and their own account, not through a shared password.
