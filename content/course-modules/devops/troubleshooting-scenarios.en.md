"Imagine that…" questions test your way of thinking, not your memory. Think aloud and follow one scheme:

1. **Clarify**: what exactly doesn't work, for whom, since when?
2. **What has changed?** A deployment, configuration, traffic, a certificate.
3. **Mitigate** if users are suffering: roll back.
4. **Split in half**: is the problem before the balancer or after? In the app or the database?
5. **Check one hypothesis at a time.**
6. **Prevent**: a test, an alert, a runbook.

---

### 1. "After the release the site returns 502"

*Mitigate*: `kubectl rollout undo`. *Investigate*: 502 means the proxy got no proper answer. `kubectl get pods`: are they restarting? `logs --previous`. Does the app listen on the port that `targetPort` points to? On `0.0.0.0`? If 502s appear only **during** releases, it's graceful shutdown: no SIGTERM handling or preStop.

### 2. "It's slow, but CPU is low"

So it's *waiting*, not computing. For what? The database (slow queries, locks, the connection pool is exhausted), an external API without a timeout, a thread pool, the disk (`iowait`), CPU throttling by limits (shows as low usage!). A trace answers best.

### 3. "It works locally, but not in the cluster"

Compare: environment variables and secrets; the image's version (was `latest` cached?); architecture (arm64/amd64); DNS and names; a NetworkPolicy; a non-root user and write access; memory limits.

### 4. "Every night at 3 o'clock the site is down for a minute"

Something on a schedule: a backup that locks tables, a CronJob, log rotation, a certificate renewal, an automatic update. Look at what's in cron and what begins at 3:00 on the graphs.

### 5. "One pod out of five gives errors"

What is different about it? Its node (`kubectl get pods -o wide`), its version (a rollout got stuck halfway), its zone, data in its cache. Take it out of the Service by changing a label, and you'll be able to study it calmly while a new pod takes its place.

### 6. "Terraform wants to delete the production database"

Don't apply! Read what "forces replacement" in the plan. Typical reasons: a resource renamed in code (a `moved` block is needed), an unchangeable parameter edited, another environment's state. Then add `prevent_destroy`.

### 7. "The TLS certificate expired"

*Now*: issue a new one. *Then*: automatic renewal (cert-manager, ACME) **and** an alert 21 days ahead, because automation breaks silently too.

### 8. "A key to the cloud got into a public repository"

Revoke it **first**. Then check the audit log for what was done with it, look for new users and machines, and only after that clean the history. Finally: secret scanning and OIDC, so that there's nothing to leak.

---

If you don't know something, say so and say how you'd find out: "I haven't worked with Istio, but I'd start by checking whether traffic reaches the sidecar". That's a better answer than a guess.
