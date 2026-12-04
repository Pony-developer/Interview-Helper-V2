Go through one complete GitHub flow cycle on the cloned documentation repository. There is no web interface in the simulator, so you'll play both roles: the developer and the "Complete pull request" button (a merge commit into `main`).

1. Create `feature/readme-badges`, append the line `![build](badge.svg)` to `README.md` and commit as `Add build badge`.
2. Publish the branch with an upstream (this is when you'd open the pull request).
3. "Complete the PR": on `main`, merge the branch with a **merge commit** (`Merge branch 'feature/readme-badges'`) and push `main`.
4. Delete the branch **on the server** and locally.

**Goal:** `main` and `origin/main` end with `Merge branch 'feature/readme-badges'` (parents: `Initial commit` and `Add build badge`); `README.md` contains both lines; `feature/readme-badges` exists neither locally nor on `origin`; HEAD is on `main`; the working tree is clean.
