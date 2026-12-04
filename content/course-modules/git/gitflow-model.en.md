**Git Flow** is a branching model published by Vincent Driessen in 2010 ("A successful Git branching model"). It gives every kind of work its own kind of branch and makes releases explicit.

## The branches

```text
                    tag 1.0          tag 1.1        tag 1.1.1
main      ●──────────●────────────────●───────────────●──────►
           \        / \              /               / \
hotfix/*    \      /   \            /     ●─────────●   \
             \    /     \          /     /               \
release/*     \  /       \  ●──●──●     /                 \
               \/         \/       \   /                   \
develop   ●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──●──►
              \     /  \       /
feature/*      ●──●     ●──●──●
```

**Two branches live forever:**

- **`main`** (originally `master`): production. Every commit on it is a released version, and each one is **tagged** (`1.0`, `1.1`, `1.1.1`). You never commit to it directly.
- **`develop`**: the integration branch for the next release. Finished features land here. Nightly builds and the test environment usually come from `develop`.

**Three kinds of supporting branches** live only as long as they're needed:

| Branch | Branches off | Merges back into | Purpose |
|---|---|---|---|
| `feature/*` | `develop` | `develop` | one feature or user story |
| `release/*` | `develop` | `main` **and** `develop` | stabilise and ship a version |
| `hotfix/*` | `main` | `main` **and** `develop` | urgent fix of production |

(The AVH edition of the tool adds `bugfix/*`, a feature-like branch for fixes during development, and `support/*` for maintaining old major versions.)

## The rules that make it work

1. **Features never touch `main`.** They go to `develop` and reach production only through a release.
2. **A release branch freezes the scope.** Once `release/1.1` is cut, new features keep going into `develop` for 1.2; the release branch only gets bug fixes, version bumps and release notes.
3. **Everything that reaches `main` also reaches `develop`.** Release and hotfix branches are merged into both, so fixes are never lost.
4. **Merges use `--no-ff`.** Each feature, release and hotfix is one visible merge commit: easy to see, easy to revert.
5. **Tags mark releases on `main`.** The tag is the version number.

## A year in the life

- Monday: Olena starts `feature/credit-limit` from `develop`; Taras starts `feature/invoice-pdf`.
- Thursday: both are reviewed and merged into `develop`. QA tests `develop` in the TEST environment.
- Two weeks later: `release/1.1` is cut from `develop`. UAT finds two bugs; they're fixed on the release branch. Meanwhile development of 1.2 continues on `develop`.
- Release day: `release/1.1` is merged into `main`, tagged `1.1`, merged back into `develop`, deleted. Production is deployed from the tag.
- A week later production breaks: `hotfix/1.1.1` from `main`, fix, merge into `main` (tag `1.1.1`) and `develop`.

## Who it's for

Git Flow shines when releases are **versioned and scheduled**, when a release needs a stabilisation phase, and when production must be patched without shipping half-done work from `develop`: packaged software, mobile apps, on-premises products, and Dynamics 365 solutions moving through DEV → TEST → UAT → PROD. For a web service deployed many times a day it's heavy; the author himself added a note in 2020 recommending simpler flows for continuously delivered software. The last lecture of this module discusses that trade-off.
