## When "unknown" is a value

SQL conditions have three results: **true**, **false** and **unknown**. Any comparison with `NULL` gives unknown, because `NULL` means "we don't have this value":

```sql
NULL = 5        -- unknown
NULL <> 5       -- unknown
NULL = NULL     -- unknown: two missing values needn't be equal
```

A `WHERE` clause keeps only the rows for which the condition is **true**. Unknown isn't good enough.

## The tables, extended

Think of unknown as "it could be either". If the result is the same for both possibilities, it's known; otherwise it stays unknown.

| p | q | p AND q | p OR q |
|---|---|---|---|
| true | unknown | unknown | **true** |
| false | unknown | **false** | unknown |
| unknown | unknown | unknown | unknown |

And NOT unknown is unknown.

The rule "could be either" gives you every entry without memorising: *false AND anything* is false, so the missing value doesn't matter; *true OR anything* is true.

## Where it bites

**1. The excluded middle fails.** You'd expect these two queries together to return every user:

```sql
SELECT * FROM users WHERE age >= 18;
SELECT * FROM users WHERE NOT (age >= 18);
```

Users with `age IS NULL` are in neither. In two-valued logic p ∨ ¬p is a tautology; here it isn't.

**2. `<>` loses rows.**

```sql
SELECT * FROM tasks WHERE assignee <> 'ann';
```

Unassigned tasks (`NULL`) disappear from the result. If "not Ann's" should include "nobody's", say so:

```sql
WHERE assignee <> 'ann' OR assignee IS NULL
WHERE assignee IS DISTINCT FROM 'ann'         -- PostgreSQL, SQL Server 2022
```

**3. `NOT IN` with a NULL in the list returns nothing.**

```sql
SELECT * FROM users WHERE id NOT IN (SELECT manager_id FROM users);
```

`x NOT IN (1, NULL)` means `x <> 1 AND x <> NULL`. The second part is unknown, so the whole is false or unknown and **never true**. A single NULL in the subquery and the result is empty. Use `NOT EXISTS`, which asks whether a matching row exists and isn't confused by NULLs:

```sql
SELECT * FROM users u
WHERE NOT EXISTS (SELECT 1 FROM users m WHERE m.manager_id = u.id);
```

**4. Constraints accept unknown.** A `CHECK (price > 0)` rejects only rows for which the condition is *false*. A NULL price passes. `WHERE` demands true; `CHECK` only forbids false. If the value is required, add `NOT NULL`.

## Outside databases

The third value hides in many places:

| Where | The third state |
|---|---|
| JavaScript | `undefined` in an optional flag; `if (flag)` and `if (flag === false)` leave a gap |
| C# | `bool?`, with the same three-valued `&` and `\|` as SQL |
| Forms | not answered yet |
| Health checks | the monitor can't reach the service: is it down? |
| Tests | skipped |

The bug is always the same: somebody has two branches for three states, and the third falls silently into one of them. "The monitor got no answer" becomes "the service is down", or worse, "the service is fine".

## Working with it

1. **Ask what unknown means here.** Not applicable, not yet known, and refused to answer are different things.
2. **Decide where it goes.** For each condition: what should happen when we don't know? For access control the safe answer is no; for a warning it's often yes.
3. **Convert at the border.** Turn unknown into a decision early (`COALESCE(age, 0)`, `flag ?? false`), so the rest of the code can use ordinary two-valued logic.
4. **Or forbid it.** `NOT NULL` with a sensible default removes a third of the cases for good.

## Summary

- A comparison with NULL is unknown; WHERE wants true, CHECK only refuses false.
- To combine unknown with something, ask whether the missing value could change the result.
- `NOT IN` plus NULL gives nothing; use `NOT EXISTS`.
- Decide consciously what "unknown" should do, preferably in one place.
