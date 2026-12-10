A **secret** is anything that gives access: a password, an API key, a token, a private key. Leaked secrets are among the most common causes of break-ins.

## Where secrets must not be

Git (even a private repository, even "just for a minute"), a container image, logs, a chat, a wiki, environment variables printed on an error page.

## A secret got into Git. What now?

1. **Revoke and replace it immediately** (rotate). This is the first step, not the last!
2. Check the logs: has anyone used it?
3. Only then clean the history (`git filter-repo`).
4. Find out why it was possible, and put a scanner in place.

Deleting the file in a new commit doesn't help: it stays in history. Bots find keys on public GitHub within a minute.

## Where to keep them

| Place | Suits |
| --- | --- |
| **HashiCorp Vault / OpenBao** | everything, any cloud, a lot of power and complexity |
| **AWS Secrets Manager, Azure Key Vault, GCP Secret Manager** | services in that cloud |
| **CI secrets** | only for the pipeline |
| **SOPS, Sealed Secrets** | encrypted files in Git (GitOps) |
| **External Secrets Operator** | brings secrets from a vault into Kubernetes |

## Levels of maturity

```text
 1. Password in code                                   ✗
 2. Password in an environment variable                ~
 3. Password in a vault, rotated by hand               ✓
 4. Password rotated automatically                     ✓✓
 5. No password: identity and short-lived tokens       ✓✓✓
```

The fifth level is **workload identity**: a service proves who it is (by a Kubernetes service account, a VM's role, GitHub's OIDC token) and receives access for an hour. There is nothing to steal or rotate.

**Dynamic secrets** of Vault: for each request it creates a new database user that lives for, say, one hour.

## The chicken and the egg

"To get the password from Vault the application needs a password for Vault." This is the **secret zero** problem, and workload identity solves it: the platform vouches for the application.

## Encryption

- **In transit**: TLS everywhere, between services too (mTLS).
- **At rest**: disks, backups, buckets.
- **Keys** are in a KMS, separately from the data they protect.
