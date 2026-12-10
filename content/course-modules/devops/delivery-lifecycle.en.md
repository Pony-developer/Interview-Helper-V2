The DevOps lifecycle is drawn as an infinity loop, because it never ends: what you learn in production becomes the next plan.

```text
 plan → code → build → test → release → deploy → operate → monitor
   ▲                                                          │
   └──────────────────────── feedback ◄───────────────────────┘
```

## What happens to one change

1. A developer opens a **pull request** with a small change.
2. **CI** builds it and runs linters, unit tests and scans. Red means no merge.
3. After merge, the pipeline produces one **artifact**: a container image, a package or a zip with a version.
4. The artifact is deployed to **staging**, where integration and smoke tests run.
5. The **same artifact** goes to **production**, gradually.
6. **Monitoring** confirms the release is healthy, or it is rolled back.

## Build once, deploy many

The most important rule of the pipeline: build the artifact **once** and promote that exact file through the environments. If you rebuild for production, you deploy something nobody tested: a dependency may have changed in between.

What differs between environments is **configuration** (URLs, secrets, sizes), which comes from outside: environment variables, config files, a secret store.

## Environments

| Environment | Who uses it | Purpose |
| --- | --- | --- |
| Local | a developer | quick experiments |
| Dev / test | the team | integration, automatic tests |
| Preview | reviewers | a temporary copy per pull request |
| Staging | QA, business | a rehearsal, as close to production as possible |
| Production | customers | the real thing |

The more staging differs from production, the less a green staging proves. Containers and infrastructure as code keep them alike.

## The twelve-factor app

A well-known list of rules for applications that are easy to deploy. The ones interviewers ask about most:

- **Config** lives in the environment, not in code.
- **Processes are stateless**: state goes to a database or cache, so any copy can serve any request.
- **Backing services** (database, queue) are attached by URL and can be swapped.
- **Build, release and run** are separate stages.
- **Disposability**: fast start, graceful shutdown.
- **Logs** are a stream to stdout; the platform collects them.
- **Dev/prod parity**: keep environments similar.

Almost everything in this course, from Docker images to Kubernetes probes, assumes your application follows these rules.
