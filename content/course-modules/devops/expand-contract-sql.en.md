The column `customers.name` must become `full_name`, but the **old version of the code still writes to `name`** during the release. Write the *expand* migration (don't drop or rename anything!):

1. Add a nullable text column `full_name`.
2. **Backfill**: copy `name` into `full_name` for existing rows.
3. Create a function and a **trigger** on `customers` (`BEFORE INSERT OR UPDATE`) that keeps both columns equal for both versions of the code:
   - on `INSERT`, whichever column is missing takes the value of the other;
   - on `UPDATE`, if `full_name` changed, copy it to `name`; otherwise, if `name` changed, copy it to `full_name`.
4. Keep the test statements at the bottom: they play the part of the old and the new code. All three rows must show equal values.

Tip: in the trigger function `TG_OP` is `'INSERT'` or `'UPDATE'`, and `a IS DISTINCT FROM b` compares values including `NULL`.
