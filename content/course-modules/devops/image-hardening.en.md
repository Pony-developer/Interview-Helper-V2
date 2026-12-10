A container is isolated, but not a fortress: it shares the host's kernel. A few simple habits remove most of the risk.

## The checklist

1. **Pin the base image**: `python:3.13-slim`, better with a digest. Never `latest`.
2. **Use a small base**: fewer packages, fewer vulnerabilities.
3. **Don't run as root.** By default the process is root inside the container. If an attacker escapes, they are root outside too.
4. **No secrets in the image**: not in `ENV`, not in `ARG`, not in a deleted file.
5. **Copy only what is needed**: `.dockerignore`, multi-stage.
6. **Scan** the image in CI and rebuild regularly to pick up security patches.
7. **Add a health check**, so the platform notices a hung application.

## A non-root user

```dockerfile
FROM python:3.13-slim
RUN useradd --create-home --uid 10001 app
WORKDIR /home/app
COPY --chown=app:app . .
USER app
```

Two consequences to know: a non-root process can't listen on ports below 1024 in many environments (use 8080), and it can't write to folders that belong to root.

## Health check

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -fsS http://localhost:8080/health || exit 1
```

`docker ps` then shows `healthy` or `unhealthy`. Kubernetes ignores this instruction: it has its own probes.

## Running with fewer rights

```bash
docker run --read-only --tmpfs /tmp \
  --cap-drop ALL --security-opt no-new-privileges \
  -m 256m --cpus 0.5 --user 10001 shop/api:1.4
```

- `--read-only`: an attacker can't change files.
- `--cap-drop ALL`: removes Linux capabilities the app doesn't need.
- `-m`, `--cpus`: one container can't starve the rest.

Avoid `--privileged` and mounting `/var/run/docker.sock`: each of them is practically root on the host.

## Scanning

```bash
docker scout cves shop/api:1.4
trivy image --severity HIGH,CRITICAL --exit-code 1 shop/api:1.4
hadolint Dockerfile                  # a linter for Dockerfiles
```

With `--exit-code 1` the pipeline fails if serious vulnerabilities are found.
