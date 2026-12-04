A colleague finished two commits on `feature/report`, switched to `main` and then ran `git branch -D feature/report` by mistake. The branch was never pushed. The commits are not lost yet.

1. Look at `git reflog` and find the last commit of the deleted branch (`Group report by month`).
2. Recreate the branch `feature/report` pointing at that commit. Stay on `main`.

**Goal:** `feature/report` exists again with `Add sales report` and `Group report by month` on top of `Initial commit`; `main` is unchanged; HEAD is on `main`; the working tree is clean.

You can use the commit id from the reflog or a reflog reference such as `HEAD@{1}`.
