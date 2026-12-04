`feature/newsletter` works, but its history is three messy commits: `wip`, `wip 2`, `fix typo`. Bring it into `main` as **one** clean commit.

1. On `main`, squash-merge `feature/newsletter`.
2. Commit the result with the message `Add newsletter signup`.
3. Delete `feature/newsletter` (Git will refuse a plain `-d` after a squash; you know why).

**Goal:** `main` has `Initial commit` and then `Add newsletter signup`, a single commit (one parent) that adds `signup.html` with all three lines; the `wip` commits are not on any branch; only `main` remains; the working tree is clean.
