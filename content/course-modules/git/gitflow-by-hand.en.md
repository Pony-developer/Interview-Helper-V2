The shop repository already has `main` and `develop` (you are on `develop`). Do one Git Flow feature **with plain Git commands** (no `git flow` tool):

1. Start `feature/cart` from `develop`.
2. Create `cart.js` with the line `cart` and commit as `Add cart`.
3. Append the line `checkout` and commit as `Add checkout button`.
4. Finish the feature the Git Flow way: merge it into `develop` with a **merge commit** (Git's default message `Merge branch 'feature/cart' into develop`) and delete the branch.

**Goal:** `develop` ends with `Merge branch 'feature/cart' into develop` (parents: `Initial commit` and `Add checkout button`); `main` still points at `Initial commit`; only `main` and `develop` remain; HEAD is on `develop`; the working tree is clean.
