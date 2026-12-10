Code is easy to roll back: start the previous version. A database isn't: the data has already changed. That's why schema changes are the riskiest part of a release.

## Migrations

A **migration** is a versioned script that changes the schema. Tools (Flyway, Liquibase, EF Core, Prisma, Alembic) remember in a special table which scripts have been applied and run the missing ones in order.

Rules:

1. Migrations live in Git with the code.
2. **Never edit a migration that has been applied**; write a new one.
3. They run in the pipeline **once** per release, before the new code (a Job, not every replica on start).

## Why "just rename the column" breaks production

During a rolling or canary release **two versions of the code work at the same time**. If the migration renames `name` to `full_name`:

- the old code asks for `name` → error;
- rollback to the old code → error.

Therefore every migration must be **backward compatible**: the previous version of the code has to keep working.

## Expand and contract

A breaking change is split into safe steps, each of them a separate release:

```text
 1. EXPAND    add the column full_name (nullable)          old code works
 2. WRITE BOTH  the code (or a trigger) fills both columns
 3. BACKFILL  copy old values in small batches
 4. SWITCH    the code reads full_name
 5. CONTRACT  drop the column name                          nobody needs it any more
```

After any of steps 1–4 you can go back safely.

## Dangerous operations

| Operation | Danger | Safer |
| --- | --- | --- |
| `DROP COLUMN` | old code breaks | drop one release later |
| `ADD COLUMN … NOT NULL` without a default | fails on existing rows | nullable → fill → `NOT NULL` |
| `CREATE INDEX` | blocks writes to a big table | `CREATE INDEX CONCURRENTLY` (PostgreSQL) |
| `UPDATE` of a million rows | long lock | batches of 1,000–10,000 |
| Changing a column's type | rewrites the table | new column + copy |

Set a `lock_timeout` for migrations: better that the migration fails than that the whole site waits for it.

## Rolling back

"Down" migrations look nice, but after `DROP COLUMN` the data is gone anyway. In practice: **roll forward** with a new fixing migration, and take a backup before a risky one. With expand/contract it is usually enough to roll back only the code.
