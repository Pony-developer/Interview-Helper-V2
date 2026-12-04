A release branch turns "whatever is in `develop`" into "version 1.2.0".

## Starting a release

```bash
git switch develop && git pull
git switch -c release/1.2.0 develop        # or: git flow release start 1.2.0
```

From this moment:

- **`release/1.2.0`** accepts only release work: bumping the version number, release notes, fixes for bugs found in testing. No new features.
- **`develop`** is open for 1.3 features again. The team isn't blocked while the release is stabilised.

Bump the version first, so every build from the branch identifies itself:

```bash
echo "1.2.0" > VERSION        # or AssemblyInfo, package.json, Solution.xml…
git commit -am "Bump version to 1.2.0"
```

The test/UAT environment is deployed from the release branch. Bugs found there are fixed **on the release branch** (and will flow back to `develop` at the end).

## Finishing a release

```bash
git switch main
git merge --no-ff release/1.2.0            # "Merge branch 'release/1.2.0'"
git tag -a 1.2.0 -m "Release 1.2.0"
git switch develop
git merge --no-ff 1.2.0                    # back-merge (fixes made during the release)
git branch -d release/1.2.0
git push origin main develop --tags
```

or simply `git flow release finish -m "Release 1.2.0" 1.2.0`, then the push.

```text
main      ●───────────────────────●  tag 1.2.0
           \                     /  \
release     \         ●─────────●    \        Bump version, fix
             \       /                \
develop   ●──●──●──●──●──●─────────────●   Merge tag '1.2.0' into develop
                        (1.3 work continues)
```

The back-merge matters: fixes made on the release branch would otherwise be missing from `develop` and come back in 1.3.

## Version numbers

Decide the number when you **start** the release (it's in the branch name). Use semantic versioning: features since the last release → minor bump (1.1 → 1.2), breaking changes → major. Pre-release builds from the branch can be labelled `1.2.0-rc.1`; the final tag is `1.2.0` (or `v1.2.0` with a tag prefix).

## Deploying

Production deployments come **from the tag on `main`**, not from a branch tip. A pipeline triggered by tags (`refs/tags/*`) builds exactly the tagged commit, so "what is in production" is always answerable with `git describe` or `git show 1.2.0`.

## One release at a time

Git Flow keeps one release branch open at a time: finish (or abandon) 1.2.0 before starting 1.3.0. If you need to support old versions in parallel, that's what `support/*` branches are for.
