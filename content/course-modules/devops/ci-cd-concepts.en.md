Three similar abbreviations, three different things:

| Practice | What it means | Who presses the button |
| --- | --- | --- |
| **Continuous Integration** (CI) | everyone merges to the main branch at least daily; each change is built and tested automatically | nobody |
| **Continuous Delivery** (CD) | every change that passes is **ready** for production at any moment | a person decides when |
| **Continuous Deployment** (CD) | every change that passes **goes** to production | nobody |

The difference between delivery and deployment is one manual approval. This is the most frequent CI/CD interview question.

## The problem CI solves

Two developers work on separate branches for three weeks. On the day of merging everything conflicts: that's **integration hell**. If they merge every day, conflicts are tiny. So CI is above all a *habit* (small branches, frequent merges), and only then a server.

Having Jenkins but long-lived branches isn't CI.

## Anatomy of a pipeline

```text
 trigger        stages
 push / PR ──► lint ─► build ─► test ─► package ─► deploy staging ─► approve ─► deploy prod
```

| Word | Meaning |
| --- | --- |
| **Pipeline / workflow** | the whole process, described in a file in the repository |
| **Stage** | a phase; stages go one after another |
| **Job** | a group of steps on one machine; jobs can run in parallel |
| **Step** | one command |
| **Runner / agent** | the machine that executes jobs |
| **Artifact** | a file that a job produces: a build, a report, an image |
| **Trigger** | what starts it: a push, a pull request, a schedule, a button |

**Pipeline as code**: the description lives in Git with the program. It is reviewed, versioned and can be restored.

## A good pipeline is

1. **Fast**: feedback within ten minutes; otherwise people stop waiting for it.
2. **Reliable**: no flaky tests. A red build must mean a real problem.
3. **Reproducible**: the same commit gives the same result (lock files, pinned images).
4. **The only way to production**: no manual copies "just this once".
5. **Fixed first**: a broken main branch is the team's first priority.

## Fail fast

Put cheap checks first: a linter (10 seconds) before unit tests (2 minutes), and those before end-to-end tests (15 minutes). There's no point in waiting a quarter of an hour to learn about a missing semicolon.
