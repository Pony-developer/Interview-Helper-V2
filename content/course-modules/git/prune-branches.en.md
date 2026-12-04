Your teammates merged the pull request for `feature/search` on the server **with a squash merge** (`Add search page (#12)` landed on `main`) and deleted the branch there. Your clone still has the local `feature/search` branch and the stale `origin/feature/search`.

1. Update your remote-tracking branches **and remove the ones deleted on the server**.
2. Look at `git branch -vv`: your local `feature/search` now tracks a branch that is "gone".
3. Delete your local `feature/search` (the work is on `main` as a squash commit, so a safe `-d` won't accept it).
4. Bring your `main` up to date with `origin/main`.

**Goal:** no `feature/search` and no `origin/feature/search`; `origin/feature/api` is still there; `main` points at `Add search page (#12)` like `origin/main`; HEAD is on `main`; the working tree is clean.
