Whenever two users can change the same data, or one operation changes several rows, you need to think about transactions. Interviewers love the "last seat", "last item in stock" and "double spend" scenarios precisely because they reveal whether you understand this.

## ACID

- **Atomicity**: all changes of a transaction happen, or none do (no half-transferred money).
- **Consistency**: the transaction moves the database from one valid state to another; constraints hold.
- **Isolation**: concurrent transactions don't see each other's intermediate state (to a degree set by the isolation level).
- **Durability**: once committed, changes survive crashes (the WAL, replication).

## Anomalies

| Anomaly | What happens |
| --- | --- |
| Dirty read | T1 reads data T2 wrote but hasn't committed; T2 rolls back |
| Non-repeatable read | T1 reads a row twice and gets different values because T2 committed in between |
| Phantom read | T1 runs the same query twice and new rows appear (T2 inserted them) |
| Lost update | T1 and T2 read the same value, both modify it, the second write overwrites the first |
| Write skew | T1 and T2 read overlapping data, make decisions, and write different rows, together breaking a rule (two doctors both go off call, leaving nobody) |

## Isolation levels

| Level | Prevents | Notes |
| --- | --- | --- |
| Read uncommitted | almost nothing | rarely used |
| Read committed | dirty reads | default in PostgreSQL, SQL Server, Oracle |
| Repeatable read / snapshot | + non-repeatable reads (and in practice phantoms with MVCC) | default in MySQL InnoDB; PostgreSQL's is snapshot isolation |
| Serializable | all anomalies, including write skew | as if transactions ran one at a time; more aborts or locking |

Most databases implement isolation with **MVCC** (multi-version concurrency control): writers create new row versions, readers see a consistent snapshot, and readers never block writers. Serializable is implemented with strict locking (two-phase locking) or with **serializable snapshot isolation** (SSI), which detects dangerous patterns and aborts one transaction.

Important: the default level (read committed) does **not** prevent lost updates or write skew. You have to design for them.

## Preventing lost updates

1. **Atomic operations**: let the database do read-modify-write in one statement.

   ```sql
   UPDATE products SET stock = stock - 1 WHERE id = 42 AND stock > 0;
   -- 1 row updated → sold; 0 rows → out of stock
   ```

2. **Pessimistic locking**: lock the row while deciding.

   ```sql
   BEGIN;
   SELECT stock FROM products WHERE id = 42 FOR UPDATE;
   -- decide…
   UPDATE products SET stock = stock - 1 WHERE id = 42;
   COMMIT;
   ```

   Simple and correct, but holds locks; keep transactions short and lock rows in a consistent order to avoid **deadlocks**.

3. **Optimistic locking**: read a version, write only if it hasn't changed, retry on conflict.

   ```sql
   UPDATE accounts SET balance = 90, version = 8 WHERE id = 7 AND version = 7;
   ```

   No locks held between read and write; ideal when conflicts are rare (and natural for HTTP APIs with ETags).

4. **Constraints**: a unique index on `(event_id, seat_id)` makes double booking impossible, whatever the code does.

5. **Serializable isolation** for complex rules that don't fit one row (write skew), accepting retries.

## Transactions across services

Inside one database, transactions are cheap. Across services or databases they're hard: two-phase commit is slow and blocks on coordinator failure, so most systems use **sagas** (a sequence of local transactions with compensating actions) and the **outbox pattern** to publish events reliably. Both are covered in the distributed systems and messaging modules.

## Practical guidance

- Keep transactions short: no network calls to other services or user think-time inside a transaction.
- Make the database enforce invariants (constraints, conditional updates); application checks alone race.
- Use idempotency keys so retries of a transaction don't apply it twice.
- For counters with massive contention (likes on a viral post), don't update one row per like: buffer and aggregate, or shard the counter into N rows and sum them on read.
- Know your database's default isolation level and what it does and doesn't prevent.
