Most of the job with Kubernetes is finding out why something isn't running. The order of questions is always the same.

## The four commands

```bash
kubectl get pods                   # what state?
kubectl describe pod <pod>         # why? Read EVENTS at the bottom
kubectl logs <pod> [-c container]  # what did the app say?
kubectl logs <pod> --previous      # …before it crashed
```

Then, if needed:

```bash
kubectl exec -it <pod> -- sh                  # go inside
kubectl port-forward svc/shop-api 8080:80     # open it on localhost
kubectl get events --sort-by=.lastTimestamp
kubectl debug -it <pod> --image=busybox       # add a debug container
kubectl top pods                              # CPU and memory
```

## Statuses and their causes

| Status | Meaning | Look for |
| --- | --- | --- |
| `Pending` | no node can take the pod | `describe`: not enough CPU/memory, taints, an unbound volume |
| `ImagePullBackOff` | can't download the image | typo in the name or tag, no registry access (`imagePullSecrets`) |
| `CrashLoopBackOff` | starts and crashes again and again | `logs --previous`: missing variable, no database; too strict liveness probe |
| `CreateContainerConfigError` | bad configuration | a ConfigMap or Secret doesn't exist |
| `OOMKilled` (exit 137) | exceeded its memory limit | raise the limit or fix the leak |
| `Running`, but `0/1` ready | the readiness probe fails | probe path and port, dependencies |
| `Terminating` forever | can't finish | finalizers, a dead node |

`BackOff` means that Kubernetes waits longer before each new attempt: 10 s, 20 s, 40 s, up to 5 minutes.

## A worked example

"The site returns 503."

1. `kubectl get pods` → `shop-api-… 0/1 Running`. So the pods aren't ready.
2. `kubectl describe pod` → `Readiness probe failed: HTTP 500`.
3. `kubectl logs` → `connection refused: db:5432`.
4. `kubectl get endpointslices -l kubernetes.io/service-name=db` → empty: the database Service has no pods behind it.
5. `kubectl get pods -l app=db` → `Pending`; `describe` → `unbound PersistentVolumeClaim`.

The cause is a disk; the symptom was a 503. Walk from the user inwards and don't guess.

## Daily commands

```bash
kubectl apply -f k8s/                  # create or update from files
kubectl diff -f k8s/                   # what would change?
kubectl get all -n prod
kubectl scale deploy/shop-api --replicas=5
kubectl rollout restart deploy/shop-api
kubectl config use-context prod        # careful: which cluster am I on?
```

Don't fix production with `kubectl edit`: the change lives in no repository and will vanish on the next deployment.
