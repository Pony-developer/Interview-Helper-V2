Deployment is technical; a **release** is for people: what's new, which version, is it safe to update.

## Semantic versioning

```text
   2 . 4 . 1
   │   │   └─ PATCH  a bug is fixed, nothing else changes
   │   └───── MINOR  something new, the old works as before
   └───────── MAJOR  something breaks: read the instructions
```

- `0.x`: anything may break.
- `2.0.0-rc.1`: a pre-release.
- `^2.4.1` in npm = any `2.x` not lower than 2.4.1; `~2.4.1` = any `2.4.x`.

For a site that's deployed ten times a day versions make little sense: there a commit SHA is enough. SemVer is for what **others depend on**: libraries, APIs, Docker images, Helm charts.

## Conventional Commits

If commit messages follow a format, a machine can compute the version and write the changelog:

| Message | Version |
| --- | --- |
| `fix: correct the tax rate` | PATCH |
| `feat: add the wish list` | MINOR |
| `feat!: remove the v1 API` or `BREAKING CHANGE:` in the text | MAJOR |
| `docs:`, `chore:`, `test:`, `refactor:` | no release |

**semantic-release** publishes after each merge; **release-please** opens a pull request "Release 2.5.0" with a ready changelog, and a person decides when to merge it.

## Changelog

For people, not a list of commits:

```text
 ## 2.5.0 (2026-03-02)
 ### Added     the wish list (#412)
 ### Fixed     tax for EU customers (#420)
 ### Removed   API v1: use v2 (migration guide)
```

## Dependencies: Dependabot and Renovate

Robots open pull requests with updates. So that they don't drown you:

- **group** small updates into one pull request a week;
- merge patch versions automatically if the tests are green;
- security updates come separately and at once;
- wait a few days after a package's release: a malicious version is usually found in the first hours.

## A release train or on demand?

| | Train (every Tuesday) | On demand |
| --- | --- | --- |
| Predictable for business | yes | no |
| Change waits | up to a week | not at all |
| Batch size | large | small |
| Suits | mobile applications, regulated industries, Dynamics 365 solutions | sites and services |

## Mobile applications: no going back

You can't roll back an application that's already on a user's phone. So: a staged rollout in the store (1 % → 10 % → 100 %), feature flags, a server that supports old versions for months, and a "please update" screen for the truly old ones.
