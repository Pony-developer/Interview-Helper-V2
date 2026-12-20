A distributed job scheduler runs tasks at specific times or on recurring schedules (cron), reliably, across many machines: sending reminder emails, generating nightly reports, expiring subscriptions, retrying failed webhooks. It's a lesson in "exactly once" in practice: claim work atomically, make execution idempotent.

## 1. Requirements

**Functional**: submit one-off jobs ("run at 2026-12-24 09:00") and recurring jobs (cron expressions, time zones); jobs call a handler (HTTP endpoint, queue message, container); cancel and update jobs; view status and history; retries with backoff; timeouts.

**Non-functional**: a job runs **at least once, and normally exactly once**; on time (seconds of delay acceptable); highly available (no single scheduler instance); scales to millions of scheduled jobs and thousands of executions per second; fairness between tenants.

## 2. Data model

```text
jobs:       job_id | tenant | schedule (cron/at) | timezone | handler | payload | retry_policy | enabled
executions: execution_id | job_id | scheduled_for | status (PENDING|CLAIMED|RUNNING|SUCCEEDED|FAILED)
            | attempt | claimed_by | lease_until | started_at | finished_at | error
```

For recurring jobs, the next execution row is created when the previous one is scheduled (or a window ahead, e.g. the next hour's runs).

## 3. Architecture

```text
API ─► Jobs DB (partitioned by bucket / time)
Scheduler workers (many) ─ poll due executions in their partitions ─► claim atomically ─► enqueue to Kafka/SQS
Executor workers ─► call handlers (with timeout) ─► report status ─► retries / DLQ
Leader-less coordination via partition leases (etcd or DB rows)
```

## 4. Finding due jobs efficiently

- Index executions by `(partition, scheduled_for)` where `status = PENDING`; each scheduler polls `WHERE scheduled_for <= now() + small_lookahead ORDER BY scheduled_for LIMIT 100`.
- **Partition** the executions (e.g. 1,024 buckets by hash of job_id); each scheduler instance holds **leases** on a subset of buckets, so instances don't compete for the same rows and can be added or removed (rebalancing on lease expiry).
- Alternative structures: **time-bucketed tables** (one row set per minute), a **timing wheel** in memory for the near future, or a delayed-message queue (SQS delay, Redis sorted set by timestamp).

## 5. Claiming and exactly-once

```sql
UPDATE executions
SET status = 'CLAIMED', claimed_by = :worker, lease_until = now() + interval '60 seconds'
WHERE execution_id = :id AND status = 'PENDING';
-- 1 row → this worker owns it; 0 rows → someone else claimed it
```

- Workers renew leases while running; if a worker dies, the lease expires and another worker re-claims (attempt + 1). So execution is **at least once**: handlers must be **idempotent** (pass `execution_id` as an idempotency key).
- Using `SELECT … FOR UPDATE SKIP LOCKED` is another common pattern for many workers polling one table.

## 6. Retries, timeouts and failures

- Each attempt has a timeout; failures retry with exponential backoff and jitter up to a max; then the execution is `FAILED` and alerts or a DLQ entry are created.
- **Misfires**: if the system was down and missed runs, the policy decides: run once now, run all missed, or skip.
- **Overlap policy** for recurring jobs: skip if the previous run is still running, queue, or allow concurrency.

## 7. Scale and fairness

- Spread work in time: avoid every tenant's job at exactly midnight (add jitter or encourage random minutes).
- Per-tenant concurrency limits and fair queues so one tenant scheduling 1 M jobs doesn't starve others.
- Separate pools for long-running jobs.

## 8. Time zones and DST

Store schedules with a time zone; compute the next run in that zone (a daily 09:00 job in Kyiv must follow daylight saving changes); define behaviour for nonexistent or duplicated local times.

## 9. Wrap up

Patterns reused here: partitioning with leases instead of a single leader, atomic claims (conditional updates), at-least-once execution with idempotent handlers, retries with backoff and DLQ, fair scheduling. Metrics: schedule lag (actual start − scheduled time), success rate, retries, executions stuck in CLAIMED/RUNNING, queue depth per tenant.
