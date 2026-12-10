Argo CD deploys whatever is on `main` of this repository. Ten minutes ago version `1.5.0` reached production, and payments stopped working. Two commits were merged after the last good state: the new version and a harmless change of the replica count.

1. Find the commit `Deploy shop-api 1.5.0` with `git log --oneline`.
2. **Undo only that commit** with `git revert`, so that the history shows what happened. Keep the default message (`--no-edit`).
3. **Push** `main`: Argo CD will pick it up.

**Goal:** `main` and `origin/main` point at the commit `Revert "Deploy shop-api 1.5.0"`; `version.txt` says `1.4.2` and the replica count stays at `5`. Don't rewrite the history with `reset` or force push.
