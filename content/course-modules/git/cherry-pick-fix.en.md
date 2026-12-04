Version 1.0 lives on the branch `release/1.0`. Meanwhile `main` received three commits: `Add coupons`, `Fix rounding in totals` and `Add wishlist`. Customers on 1.0 need **only the rounding fix**: no coupons, no wishlist.

1. Switch to `release/1.0`.
2. Find the fix (`git log --oneline main`).
3. Apply just that commit to `release/1.0`.

**Goal:** `release/1.0` has `Add totals` and then a commit `Fix rounding in totals` that changes only `totals.py` (to `total = round(sum, 2)`); `main` is unchanged; HEAD is on `release/1.0`; there is no `coupons.py` or `wishlist.py` on the release branch.

Keep the original commit message (don't add `-x` for this task).
