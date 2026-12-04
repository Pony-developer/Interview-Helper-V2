Git doesn't tell a team how to use branches. A **branching strategy** is that agreement: which long-lived branches exist, where new work starts, how it gets merged and what gets deployed. The right one depends on how you release.

## Centralised (everyone on main)

Everyone commits to `main` and pulls often. Simple, works for tiny teams, but there is no review step and a broken commit blocks everybody.

## Feature branch workflow

Every change happens on its own branch and enters `main` through a reviewed merge (a pull request). This is the foundation of all the others.

## GitHub flow

```text
main ──●────●────────●──────●──►   always deployable
        \          /  \    /
         ●──●──●──●    ●──●        short-lived feature branches, PR, deploy
```

1. Branch from `main`.
2. Commit, push, open a pull request early.
3. Review, CI green.
4. Merge to `main`, deploy (often automatically), delete the branch.

One long-lived branch. Ideal for web apps and services with continuous delivery.

## GitLab flow (environment branches)

GitHub flow plus branches that represent environments or versions:

```text
main ──► staging ──► production          (code is promoted by merging forward)
main ──► release/1.4, release/1.5        (when several versions are supported)
```

Fixes go to `main` first and are cherry-picked or merged "downstream".

## Git Flow

```text
main     ──●───────────────●──────●──►      releases only, tagged
develop  ──●──●──●──●──●──●──●──●──●──►     integration of the next release
feature/*     ●──●   ●──●                    from develop, back into develop
release/*              ●──●                  stabilise a version
hotfix/*                          ●          from main, into main and develop
```

Two long-lived branches and three kinds of supporting branches. Designed for **versioned, scheduled releases** and products where several versions coexist. It has its own module next.

## Trunk-based development

Everyone integrates into one trunk at least daily, via very short branches (hours) or directly. Unfinished features hide behind **feature flags**; releases are cut from the trunk (sometimes as short-lived release branches). It needs strong automated testing and gives the fastest feedback. Lecture "Trunk-based development" covers it.

## Choosing

| If you… | Consider |
|---|---|
| deploy a web service many times a day | GitHub flow or trunk-based |
| ship versioned releases on a schedule, maintain old versions | Git Flow |
| promote builds through dev → test → prod environments | GitLab flow, or Git Flow with environments |
| have a small team and a simple project | GitHub flow |

Dynamics 365 projects often ship **versioned solutions** through several environments (DEV → TEST/UAT → PROD), which is why many of those teams use Git Flow or a lighter variant of it with `develop`, release branches and tags (module "Git for Dynamics 365 projects").

Whatever you choose, write it down (a CONTRIBUTING.md), protect the long-lived branches, and keep feature branches short.
