## Middle

### What happens after `kubectl apply`?
API server: authentication, authorization, admission, write to etcd → the controller creates a ReplicaSet and pods → the scheduler chooses nodes → kubelet pulls images and starts them → once ready, pods get into the Service.

### Liveness, readiness, startup?
Liveness fails → restart. Readiness fails → no traffic. Startup → the others wait. Don't check dependencies in liveness.

### Requests and limits?
Requests are for scheduling, limits are a ceiling. Over CPU: throttling; over memory: OOMKilled.

### How do you deploy without downtime?
Rolling update with `maxUnavailable: 0`, an honest readiness probe, SIGTERM handling, a preStop pause, at least two replicas, a PDB, backward compatible migrations.

### Blue/green or canary?
Blue/green: instant rollback, double resources. Canary: less risk for users, needs metrics and traffic.

### What's in Terraform state, and how do you work with it in a team?
A map of code to real resources (with secrets!). A remote backend with locking, separate states per environment, plan in the PR, apply from the pipeline only.

### How do you give a pipeline access to the cloud?
OIDC: a short-lived token for a role limited to this repository and branch. No permanent keys.

### Push or pull deployment?
Push: CI has the cluster's keys. Pull (GitOps): an agent takes the state from Git itself; it's safer, and there's no drift.

### Symptom or cause: what do you alert on?
On symptoms that users notice: errors, latency, SLO burn rate.

## Senior

### The pipeline takes 50 minutes. What do you do?
Measure first. Then: cache, parallelism, splitting tests, running only what's affected, slow E2E after the merge, more powerful runners. A target of ten minutes.

### Design the delivery of 40 microservices.
A standard template of a pipeline (reusable workflow), image by SHA, scan and sign, a manifests repository, Argo CD, canary with automatic analysis, a separate account for prod, a developer portal.

### How do you move a monolith to Kubernetes?
Ask *why* first. Then: containerize as it is; move config and state out; add probes and metrics; deploy next to the old one and shift traffic gradually; split out services only where there's a reason.

### The cloud bill doubled. What do you do?
Look at the cost by service and by tag over time. The usual suspects: outgoing traffic, NAT, forgotten environments, logs, oversized machines. Then budgets and alerts.

### How do you convince a team to release more often?
With numbers (DORA) and small steps: feature flags, automatic tests for the riskiest place, quick rollback. Trust appears when a rollback takes a minute.

### Tell me about your worst incident.
Use **STAR**: situation, task, action, result. Be sure to say what *you* did, what you learned and what changed so that it won't happen again. Don't blame colleagues.

## Questions to ask them

- How often do you release, and how long does it take from a commit to production?
- What happened in the last serious incident, and what changed after it?
- How is on-call organised? How many night calls were there last month?
