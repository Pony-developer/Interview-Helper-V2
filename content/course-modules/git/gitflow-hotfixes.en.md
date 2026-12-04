Production (version 1.0.0, the tag on `main`) has a bug: negative prices. `develop` already contains unreleased work. You can't release `develop` now, and you can't commit to `main` directly. That is what a **hotfix branch** is for.

## The hotfix flow

```bash
git switch -c hotfix/1.0.1 main            # or: git flow hotfix start 1.0.1
# fix the bug, bump the version
git commit -am "Fix negative prices"

git switch main
git merge --no-ff hotfix/1.0.1             # "Merge branch 'hotfix/1.0.1'"
git tag -a 1.0.1 -m "Hotfix 1.0.1"
git switch develop
git merge --no-ff 1.0.1                    # the fix must not be lost in the next release
git branch -d hotfix/1.0.1
git push origin main develop --tags
```

or `git flow hotfix finish -m "Hotfix 1.0.1" 1.0.1`.

```text
main      ●──────────────────●  tag 1.0.1
tag 1.0.0  \                / \
hotfix      ●──────────────●   \
develop   ●──●──●──(new work)───●   Merge tag '1.0.1' into develop
```

The fix reaches production **without** the unreleased `develop` work, and `develop` receives the fix, so 1.1.0 doesn't reintroduce the bug.

## Hotfix while a release is open

If `release/1.1.0` is being stabilised, merge the hotfix into the **release branch** instead of `develop`: the release will carry it into `main` and `develop` when it finishes. git-flow does this automatically. (If the fix is urgent for `develop` too, merge it there as well.)

## Rules

- **Patch version only**: `1.0.0 → 1.0.1`. A hotfix is the smallest change that fixes production; no features, no refactoring.
- **Branch from the tag that is in production** (usually `main`'s tip). If you maintain several old versions, hotfix the right `support/*` branch.
- **Test it** like a release: the hotfix branch is deployed to a test environment first.
- **Finish promptly**; a long-lived hotfix branch defeats its purpose.

## Hotfix vs bugfix vs revert

| Situation | Use |
|---|---|
| Bug in production, must be fixed now | `hotfix/*` from `main` |
| Bug found in `develop` or during release testing | fix on `bugfix/*`/`feature/*` (into develop) or directly on the release branch |
| A feature in `develop` must be pulled from the next release | `git revert -m 1 <feature merge>` on develop |
| A released commit must be undone in production | hotfix containing a `git revert` |

## In Dynamics 365 terms

A hotfix is typically a patch to a managed solution: bump the solution version's build or revision part (`1.0.1.0`), build from the hotfix branch, deploy to UAT, then PROD from the tag. Because the same changes are merged back into `develop`, the next full solution release includes them.
