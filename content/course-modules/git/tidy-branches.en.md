The blog repository has collected branches. You are on `main`. Clean up:

1. `fix-typo` is already merged into `main`: delete it safely (it must not need forcing).
2. `experiment` was a dead end and is **not** merged: delete it anyway.
3. `feature-login` doesn't follow the team's naming: rename it to `feature/login`.

**Goal:** only two branches remain, `main` and `feature/login`, both pointing at `Fix title typo`; the `Try an idea` commit is gone from every branch; HEAD is on `main`.

Start with `git branch -v` and `git branch --merged` to see which is which.
