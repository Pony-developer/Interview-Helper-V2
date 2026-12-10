An image is not one file but a stack of **layers**. Understanding them explains build speed, image size and several interview questions.

## Layers

Each `RUN`, `COPY` and `ADD` instruction adds a read-only layer that records which files changed. A container puts one thin **writable layer** on top; it disappears with the container.

```text
 ┌──────────────────────────┐
 │ writable layer           │  ← this container only
 ├──────────────────────────┤
 │ COPY . .                 │
 │ RUN npm ci               │   image layers: read-only,
 │ COPY package*.json ./    │   shared by all containers
 │ FROM node:22-alpine      │
 └──────────────────────────┘
```

Ten containers of one image share its layers, so the image is stored once. When a container changes a file from the image, the file is first copied to the writable layer: **copy-on-write**.

## The build cache

While building, Docker reuses a layer if the instruction **and the files it uses** are unchanged. As soon as one layer is rebuilt, **everything after it is rebuilt too**.

So: put what changes rarely at the top and what changes often at the bottom.

| Slow | Fast |
| --- | --- |
| `COPY . .` | `COPY package*.json ./` |
| `RUN npm ci` | `RUN npm ci` |
| | `COPY . .` |

In the slow version any edit to any file invalidates `npm ci`. In the fast one dependencies are reinstalled only when the manifest changes.

## Deleting doesn't shrink

```dockerfile
RUN apt-get update && apt-get install -y build-essential
RUN rm -rf /var/lib/apt/lists/*      # too late!
```

The files still exist in the earlier layer. Clean up **in the same `RUN`**:

```dockerfile
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
```

For the same reason a **secret** copied in and deleted later can still be extracted from the image. Never put secrets in layers.

## Tags and digests

`nginx:1.27` is a **tag**, a movable label: tomorrow it may point to a newer image. A **digest** (`nginx@sha256:…`) identifies exact content and never changes.

`latest` isn't special: it is just the default tag name. It doesn't mean "the newest", and in production it makes it impossible to say what is running or to roll back. Tag your images with the version or the Git commit.

## .dockerignore

The **build context** (the folder in `docker build .`) is sent to the builder. Exclude what isn't needed:

```text
.git
node_modules
dist
.env*
*.md
```

Faster builds, better caching, and no secrets copied in by accident.
