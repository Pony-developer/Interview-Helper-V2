Any tool can run commands one after another. The craft is in making the pipeline fast, safe and trustworthy.

## Speed

**Parallelism.** Independent jobs run side by side:

```text
        ┌─► lint ───────┐
 push ──┼─► unit tests ─┼─► build image ─► deploy
        └─► scan ───────┘
```

**Caching.** Don't download the same packages every time. The cache key should include a hash of the lock file, so a changed dependency gives a new cache:

```yaml
key: npm-${{ hashFiles('package-lock.json') }}
```

**Cache or artifact?** A frequent question:

| | Cache | Artifact |
| --- | --- | --- |
| Holds | dependencies | results of work |
| If it's lost | the job is slower | the next job fails |
| Example | `~/.npm`, Docker layers | `dist/`, test report |

**Other tricks**: cancel outdated runs of the same branch, run only what's affected in a monorepo (path filters), split long tests between machines.

## The test pyramid

```text
        ▲   E2E          few, slow, fragile
       ▲▲▲  integration  some
     ▲▲▲▲▲▲ unit         many, fast
```

Many unit tests, fewer integration tests, a handful of end-to-end tests for the main scenarios. The reverse ("ice-cream cone") gives a slow and flaky pipeline.

## Quality gates

A **gate** is a condition without which the change doesn't go further:

- the linter and the compiler are clean;
- tests pass, coverage hasn't dropped;
- no critical vulnerabilities in dependencies or the image;
- at least one review approved;
- before production: approval or successful smoke tests.

Gates work only when they can't be skipped: turn on **branch protection**.

## Secrets in pipelines

1. Keep them in the CI's secret store, never in the YAML file.
2. Better no stored secrets at all: **OIDC** gives the job a short-lived token of the cloud for this run only.
3. Don't give secrets to pull requests from strangers' forks: their code would read them.
4. Minimum rights: the test job doesn't need the production key.

## Flaky tests

A test that sometimes fails teaches people to press "retry", and one day they'll retry a real bug. Move it to quarantine (it runs but doesn't block), open a task, and fix or delete it.

## Rollback is part of the design

Before deploying answer three questions: *How will I know it went wrong? How do I go back? How long does it take?*
