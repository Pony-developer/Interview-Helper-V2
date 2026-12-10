Questions for a Junior DevOps engineer or a developer who is asked about DevOps. Try to answer aloud before reading.

### What is DevOps?
A culture of shared responsibility for building and running software, supported by automation (CI/CD, IaC, monitoring). The aim is frequent, small, safe releases.

### How does CI differ from CD?
CI: changes are merged often, each one built and tested. Delivery: each is ready for release, a person presses the button. Deployment: released automatically.

### Container or virtual machine?
A VM has its own kernel and a full OS; a container is an isolated process on the host's shared kernel. Lighter and faster, with weaker isolation.

### Image and container?
An image is an immutable template of layers; a container is a running instance with a thin writable layer.

### COPY or ADD? CMD or ENTRYPOINT?
`COPY` only copies; `ADD` also unpacks archives and downloads URLs, so prefer `COPY`. `ENTRYPOINT` is the fixed command, `CMD` its default arguments, easily replaced.

### How do you reduce an image?
Multi-stage build, a small base, joined `RUN`s with cleaning, `.dockerignore`, production dependencies only.

### How do containers keep data?
In volumes. The container's own layer dies with it.

### What is Kubernetes for?
Runs containers on many machines: placement, self-healing, balancing, scaling, updates without downtime.

### Pod, Deployment, Service?
Pod: containers run together. Deployment: keeps N copies and updates them. Service: a stable address for them.

### A pod is in CrashLoopBackOff. What do you do?
`kubectl describe pod` (events), `kubectl logs --previous`. Usually configuration, an unavailable dependency or too strict a liveness probe.

### What happens when you type a URL in the browser?
DNS → TCP → TLS → HTTP → balancer → application → database → back.

### How do you find what listens on port 8080?
`ss -tulpn | grep 8080` (or `lsof -i :8080`).

### The disk is full. What do you do?
`df -h`, then `du -sh /* | sort -h`. Often logs, old images (`docker system prune`). Remember deleted but open files: `lsof +L1`.

### SIGTERM and SIGKILL?
SIGTERM (15) asks to finish and can be handled; SIGKILL (9) kills at once.

### What is infrastructure as code?
Infrastructure is described in files in Git and created by a tool: repeatable, reviewable, restorable.

### What is idempotence?
A repeated run gives the same result as one.

### Where do you keep passwords?
In a secret store (Vault, Key Vault, CI secrets), never in Git or an image.
