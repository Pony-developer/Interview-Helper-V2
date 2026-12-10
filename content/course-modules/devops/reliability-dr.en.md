## Backups

A backup you've never restored isn't a backup, it's hope.

**The 3-2-1 rule**: **3** copies, on **2** kinds of storage, **1** in another place. Today it's extended with one copy that can't be changed (**immutable**), so a ransomware virus can't encrypt it.

| Kind | Copies | Restoring |
| --- | --- | --- |
| **Full** | everything | fast |
| **Incremental** | changes since the last copy | slow: all copies in order |
| **Differential** | changes since the last full one | medium |
| **Point-in-time** | the log of all transactions | to any second |

Replication **isn't** a backup: `DROP TABLE` is copied to the replica within milliseconds.

## RPO and RTO

```text
      last backup             disaster            working again
 ─────────●─────────────────────✗─────────────────────●────────► time
          └──────── RPO ────────┘└──────── RTO ───────┘
             how much data            how long we
             we may lose              may be down
```

- **RPO** (Recovery Point Objective): how much data may be lost. Determines how often you copy.
- **RTO** (Recovery Time Objective): how fast you must recover. Determines the architecture.

| Strategy | RTO | Cost |
| --- | --- | --- |
| Backup and restore | hours to days | $ |
| Pilot light: the database is copied, servers are off | tens of minutes | $$ |
| Warm standby: a small copy is running | minutes | $$$ |
| Active/active in two regions | seconds | $$$$ |

Business chooses, not engineers: every step costs several times more.

## Patterns of reliability

| Pattern | Idea |
| --- | --- |
| **Redundancy** | no single point of failure |
| **Timeout** | don't wait forever |
| **Retry** with growing pauses and jitter | a temporary error will pass |
| **Circuit breaker** | stop calling what's broken, give it time |
| **Bulkhead** | one failing part doesn't sink the ship |
| **Rate limiting** | protection from overload |
| **Graceful degradation** | recommendations are down, but you can still buy |
| **Queue** | smooths out peaks |

Careful with retries: if everyone retries at once, a weak service is finished off (**retry storm**). So add pauses that grow (1, 2, 4 s) with randomness (**jitter**).

## Chaos engineering

Netflix turns off random production servers in the daytime to be sure the system survives. Start smaller: a **game day** once a quarter. Kill a pod, block access to the database, restore from a copy, and time it.
