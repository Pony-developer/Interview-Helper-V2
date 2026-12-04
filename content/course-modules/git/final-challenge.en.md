It's release day for the bookshop. You've cloned the team repository, initialised git-flow and built the `feature/reviews` branch (two commits). Meanwhile a teammate pushed `Add sorting` to `develop` on the server. Ship version **2.1.0**:

1. Update your local `develop` with the teammate's work.
2. Rebase `feature/reviews` onto the updated `develop`, so the feature sits on top of `Add sorting`.
3. Finish the feature with git flow (it has two commits, so expect a merge commit).
4. Start release `2.1.0`, set `VERSION` to `2.1.0` and commit as `Bump version to 2.1.0`.
5. Finish the release with the tag message `Release 2.1.0`.
6. Push `main`, `develop` and the tags.

**Goal:**

- `develop`: `Initial commit` → `Add search` → `Add sorting` → (feature merge) `Merge branch 'feature/reviews' into develop` whose second parent is `Show review stars` (after `Add book reviews`, both on top of `Add sorting`) → `Merge tag '2.1.0' into develop`;
- `main`: `Initial commit` → `Merge branch 'release/2.1.0'`, tagged `2.1.0` (annotated, "Release 2.1.0"), with `Bump version to 2.1.0` on the release side;
- `origin` has the same `main`, `develop` and tag; no `feature/*` or `release/*` branches remain; HEAD is on `develop`; the working tree is clean.

This is worth 10 points. Take it step by step and watch the graph.
