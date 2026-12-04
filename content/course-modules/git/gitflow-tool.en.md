The **git-flow** command-line extension wraps the Git Flow conventions into short commands. The maintained version is **git-flow AVH Edition** (and its successor *git-flow-next*); Git for Windows ships it, on macOS `brew install git-flow-avh`, on Linux `apt install git-flow`.

## Initialising

```bash
git flow init        # asks for branch names and prefixes
git flow init -d     # accept the defaults
```

```text
Branch name for production releases: [main]
Branch name for "next release" development: [develop]
Feature branches? [feature/]
Bugfix branches? [bugfix/]
Release branches? [release/]
Hotfix branches? [hotfix/]
Support branches? [support/]
Version tag prefix? []
```

It creates `develop` (from `main`) if it doesn't exist, stores the answers in `.git/config` under `gitflow.*`, and switches to `develop`. A common choice is the version tag prefix `v`, so releases are tagged `v1.2.0`:

```bash
git config gitflow.prefix.versiontag v
```

## Features

```bash
git flow feature start cart          # = git switch -c feature/cart develop
git flow feature publish cart        # = git push -u origin feature/cart
git flow feature finish cart         # merge into develop, delete the branch, switch to develop
git flow feature list
```

`finish` merges with `--no-ff`, **except when the feature has exactly one commit**: then git-flow fast-forwards, since a merge commit around a single commit adds nothing (`finish --no-ff` forces a merge commit anyway).

## Releases

```bash
git flow release start 1.2.0
# bump the version, final fixes, commit
git flow release finish -m "Release 1.2.0" 1.2.0
git push origin main develop --tags
```

`release finish`:

1. merges `release/1.2.0` into `main` (`--no-ff`);
2. creates the annotated tag `1.2.0` on `main` (the `-m` text is the tag message; without it, git-flow opens your editor);
3. back-merges into `develop` (AVH merges the **tag**, giving `Merge tag '1.2.0' into develop`; the original tool merged the release branch);
4. deletes the release branch and leaves you on `develop`.

Useful flags: `-k` keep the branch, `-n` don't tag, `-p` push everything when done, `-F` fetch first.

## Hotfixes

```bash
git flow hotfix start 1.2.1          # from main
# fix, bump the version, commit
git flow hotfix finish -m "Hotfix 1.2.1" 1.2.1
```

Merged into `main`, tagged, back-merged into `develop`, or into the open **release** branch if there is one (the release carries the fix to `develop` when it finishes).

## When a finish hits a conflict

`finish` is a sequence of merges, so it can stop on a conflict. Resolve it like any merge (`git add`, `git commit`), then **run the same `finish` command again**: git-flow skips the steps already done and continues.

## Tool or plain Git?

The tool removes typos from a repetitive process and enforces the rules. But everything it does is ordinary Git, which you should be able to do by hand: on build servers, in pull-request-based teams (where the final merge happens on the server), or when the tool isn't installed. Practise both in this module.

> The simulator implements git-flow AVH's behaviour: `init`, `feature`, `bugfix`, `release`, `hotfix` with `start`, `finish`, `publish`, `list`, `delete`.
