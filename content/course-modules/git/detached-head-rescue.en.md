A colleague wanted to try an idea on top of the old `Version 1`. They checked out that commit (HEAD is now **detached**) and committed `Spike on version 1`. No branch points at that commit, so it will be lost as soon as they switch away.

1. Run `git status` and look at the graph: notice "HEAD detached".
2. Keep the spike: create a branch named `spike` at the current commit.
3. Switch back to `main`.

**Goal:** `main` points at `Version 2`; `spike` points at `Spike on version 1`, whose parent is `Version 1`; HEAD is on `main` and the working tree is clean.
