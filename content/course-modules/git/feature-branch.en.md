The shop repository has one commit on `main`. Build the search feature on its own branch:

1. Create a branch `feature/search` from `main` and switch to it.
2. Create `search.js` with the line `search()` and commit it as `Add search`.
3. Append the line `highlight()` to `search.js` and commit as `Highlight results`.
4. Switch back to `main`.

**Goal:** `main` still points at `Initial commit`; `feature/search` has `Add search` and `Highlight results` on top of it; HEAD is on `main` and the working tree is clean (there is no `search.js` on main).

Watch the graph panel: the branch moves with each commit while `main` stays put.
