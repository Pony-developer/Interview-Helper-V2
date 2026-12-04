Version `1.0.0` is in production (tagged on `main`). `develop` already has an unreleased `Add wishlist`. A customer reports negative prices: `price.js` contains `price = p`. Ship **1.0.1** with the git flow tool:

1. Start the hotfix `1.0.1`.
2. Fix `price.js` so it contains `price = max(0, p)`, and set `VERSION` to `1.0.1`. Commit both in one commit `Fix negative prices`.
3. Finish the hotfix with the tag message `Hotfix 1.0.1`.

**Goal:**

- `main` ends with `Merge branch 'hotfix/1.0.1'`, tagged `1.0.1` (annotated, "Hotfix 1.0.1"); it does **not** contain `Add wishlist`;
- `develop` ends with `Merge tag '1.0.1' into develop` and contains both the wishlist and the fix;
- tag `1.0.0` is unchanged; `hotfix/1.0.1` no longer exists;
- HEAD is on `develop`, the working tree is clean.
