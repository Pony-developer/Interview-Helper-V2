`feature/profile` has two commits; `main` hasn't moved since the branch was created, so a plain `git merge` would fast-forward. The team wants every feature visible as a merge commit.

1. On `main`, merge `feature/profile` so that a **merge commit** is created, with Git's default message `Merge branch 'feature/profile'`.
2. Delete the `feature/profile` branch.

**Goal:** `main` ends with the merge commit `Merge branch 'feature/profile'` whose parents are `Initial commit` and `Add avatar to profile`; only the `main` branch remains; the working tree is clean.
