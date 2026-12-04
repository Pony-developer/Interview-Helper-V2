You cloned the shop, initialised git-flow, and `develop` has a new feature (`Add coupons`) that's already pushed. Time to ship **1.2.0** with the git flow tool:

1. Start the release `1.2.0`.
2. Bump the version: `VERSION` must contain the line `1.2.0`. Commit as `Bump version to 1.2.0`.
3. Finish the release with the tag message `Release 1.2.0`.
4. Push `main`, `develop` and the tags to `origin`.

**Goal:**

- `main` ends with `Merge branch 'release/1.2.0'`, tagged `1.2.0` (annotated, "Release 1.2.0");
- `develop` ends with `Merge tag '1.2.0' into develop`;
- `release/1.2.0` no longer exists;
- `origin` has the same `main`, `develop` and the tag `1.2.0`;
- HEAD is on `develop`, the working tree is clean.
