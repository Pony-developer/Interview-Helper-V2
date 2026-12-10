Two settings decide whether an application behaves well in a cluster: **probes** tell Kubernetes if it is healthy, **resources** tell how much it needs. Both are asked about in nearly every interview.

## Three probes

| Probe | Question | If it fails |
| --- | --- | --- |
| **liveness** | Is the app stuck? | the container is **restarted** |
| **readiness** | Can it take requests now? | **no traffic** until it recovers |
| **startup** | Has it finished starting? | the other probes wait |

```yaml
startupProbe:
  httpGet: { path: /healthz, port: 3000 }
  failureThreshold: 30      # up to 30 × 5 s to start
  periodSeconds: 5
livenessProbe:
  httpGet: { path: /healthz, port: 3000 }
  periodSeconds: 10
readinessProbe:
  httpGet: { path: /ready, port: 3000 }
  periodSeconds: 5
```

**The classic mistake: checking the database in the liveness probe.** The database hiccups, every pod fails liveness, Kubernetes restarts all of them at once, and a small problem becomes a full outage. Liveness checks only the process itself. Dependencies belong in readiness, and even there with care.

## Requests and limits

```yaml
resources:
  requests:
    cpu: 100m          # 0.1 of a core
    memory: 128Mi
  limits:
    memory: 256Mi
```

- **Request**: what is *reserved*. The scheduler uses it to pick a node.
- **Limit**: the ceiling.

What happens at the ceiling differs:

| Resource | Over the limit |
| --- | --- |
| **CPU** | throttled: the app slows down |
| **Memory** | killed: `OOMKilled`, exit code 137 |

Units: `1000m` = 1 core; `Mi` is mebibytes. Careful: `128m` of memory is 0.128 of a **byte**.

Many teams set no CPU limit (it slows apps down even on an idle node) but always set a memory limit.

## QoS: who is evicted first

When a node runs out of memory, Kubernetes evicts pods by class:

1. **BestEffort**: no requests or limits. Dies first.
2. **Burstable**: has requests.
3. **Guaranteed**: requests equal limits for CPU and memory. Dies last.

## Graceful shutdown

When stopping a pod, Kubernetes removes it from Services **and** sends SIGTERM *at the same time*, then waits `terminationGracePeriodSeconds` (30) before SIGKILL. Because the two happen in parallel, a few requests may still arrive. So: handle SIGTERM, and add a short pause:

```yaml
lifecycle:
  preStop:
    exec:
      command: ["sleep", "5"]
```
