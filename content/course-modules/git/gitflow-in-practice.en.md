## Common pitfalls

**Forgetting the back-merge.** A fix made on a release or hotfix branch that never reaches `develop` comes back as a "regression" in the next release. Always finish branches through the tool or a checklist; never just merge into `main` and delete.

**Long-lived feature branches.** Git Flow doesn't make month-long features safe; it only gives them a name. Merge `develop` into them often, split big stories, or hide work behind feature flags.

**Committing to develop or main directly.** Protect both branches: pull requests only, required build, no force push.

**Release branches that never end.** If `release/2.0` lives for two months while fixes are applied to both it and `develop`, you have two parallel products. Keep stabilisation short.

**Merge conflicts at finish time.** They usually mean `develop` and the release/hotfix diverged in the same files. Resolve, commit, rerun finish. Back-merging release fixes early (merging the release branch into `develop` mid-way) reduces the pile-up.

**Pull requests and the tool.** In PR-based teams the "finish" merge happens on the server. Then: feature PRs target `develop`; release and hotfix PRs target `main`, and a second PR (or an automated back-merge) brings `main` into `develop`; the tag is created by the pipeline or by hand on `main`.

## Variants teams actually use

- **Git Flow lite**: `main` + `develop` + feature branches; releases are tags on `main` after merging `develop`, no release branches.
- **Release branches without develop** (GitLab flow / "release flow" at Microsoft): features merge to `main`; `release/x.y` is cut for each version and receives cherry-picked fixes.
- **Environment branches** (`dev`, `test`, `prod`): common in Dynamics 365 shops, but fragile: branches drift apart. Prefer promoting **the same build artefact** (a solution package built once from a tag) through environments over merging code between environment branches.

## Criticism and the alternative

Git Flow was designed for software with explicit versions. For continuously deployed web services, the extra `develop` branch and release ceremony slow delivery and delay integration; GitHub flow or trunk-based development fit better. Vincent Driessen added exactly this note to his original article in 2020.

A fair interview answer: *"Git Flow suits versioned, scheduled releases with a stabilisation phase and the need to hotfix production independently, like packaged software or Dynamics 365 solutions moving through environments. For SaaS with continuous delivery I'd choose trunk-based development or GitHub flow with feature flags."*

## A checklist for a Git Flow repository

- `main` and `develop` exist and are protected.
- `develop` is the default branch for pull requests.
- Prefixes agreed: `feature/`, `bugfix/`, `release/`, `hotfix/`; tag prefix decided (`v` or none).
- Merge strategy for PRs into `develop`: no-fast-forward merge (or squash, decided explicitly).
- Pipelines: CI on every PR; deploy `develop` to DEV/TEST; release branches to UAT; tags on `main` to PROD.
- Release and hotfix finish documented (or done with git-flow), including the back-merge.
- Old branches deleted after merge; `fetch.prune` enabled.
