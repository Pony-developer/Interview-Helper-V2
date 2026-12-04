`feature/cart` was branched from `main` before someone added a license to `main`. The team wants a **linear history** (no merge commits).

1. Rebase `feature/cart` onto `main`.
2. Bring the feature into `main` with a **fast-forward** merge.
3. Delete `feature/cart`.

**Goal:** `main` is a straight line: `Initial commit` → `Add license` → `Add cart` → `Show cart total`; there are no merge commits; only `main` remains; the working tree is clean.

Compare the graph before and after the rebase: the cart commits get new ids and a new parent.
