A **registry** is a server for images: the pipeline pushes there, servers pull from there. Docker Hub is the default; companies use GHCR (GitHub), GitLab Registry, ECR (AWS), ACR (Azure), Artifact Registry (Google) or a self-hosted Harbor.

## The name of an image

```text
 ghcr.io / acme / shop-api : 1.4.2
 └──┬──┘  └─┬─┘  └───┬───┘  └─┬─┘
 registry  owner  repository  tag
```

Without a registry Docker assumes Docker Hub: `nginx` means `docker.io/library/nginx:latest`.

```bash
docker login ghcr.io
docker build -t ghcr.io/acme/shop-api:1.4.2 .
docker push ghcr.io/acme/shop-api:1.4.2
```

## How to tag

| Tag | Example | For |
| --- | --- | --- |
| Commit SHA | `sha-3f2a9c1` | exact traceability: which code is running |
| Semantic version | `1.4.2` | releases for people |
| Branch | `main` | a moving pointer for test environments |
| `latest` | | local experiments, not production |

A common scheme: CI builds an image on every merge, tags it with the **commit SHA**, and adds the version tag when it is released. It is the same image (the same digest) under two names, so nothing is rebuilt.

Make production tags **immutable**: many registries can forbid overwriting a tag. The strictest way is deploying by digest: `shop-api@sha256:9b1c…`.

## Why not latest in production

1. You can't tell which version is running.
2. Two servers that pulled on different days run different code under one name.
3. There is nothing to roll back to.
4. Kubernetes doesn't restart pods when the tag's content changes, because nothing changed in the manifest.

## Architectures

Images are built for a processor: `linux/amd64` (most servers) or `linux/arm64` (Apple Silicon, AWS Graviton). Running the wrong one gives `exec format error`. Build both at once:

```bash
docker buildx build --platform linux/amd64,linux/arm64 \
  -t ghcr.io/acme/shop-api:1.4.2 --push .
```

## Housekeeping

Every merge adds an image, so storage grows without end. Set a **retention policy**: delete untagged images, keep the last N, never delete released versions. Docker Hub also limits anonymous pulls, so busy CI should log in or use a mirror.
