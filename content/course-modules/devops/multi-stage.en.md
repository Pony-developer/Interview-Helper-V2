To build a program you need compilers, SDKs and dev dependencies. To run it you need almost none of them. A **multi-stage build** uses one image to build and another, small one to run.

```dockerfile
# ── stage 1: build ───────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY Shop.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /out --no-restore

# ── stage 2: run ─────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /out .
USER app
ENTRYPOINT ["dotnet", "Shop.dll"]
```

Each `FROM` starts a new stage. Only the **last** one becomes the image; from the others you take exactly what you name with `COPY --from`.

## What you gain

| | One stage | Multi-stage |
| --- | --- | --- |
| Size | ~900 MB | ~220 MB |
| In the image | SDK, source code, caches | the runtime and the program |
| Attack surface | large | small |

A compiled Go program can even run on `scratch`, an empty image, and weigh 10 MB.

## Choosing the runtime image

| Base | Size | Notes |
| --- | --- | --- |
| `debian`, `ubuntu` | medium | everything works, good for debugging |
| `*-slim` | small | a safe default |
| `*-alpine` | very small | uses `musl` instead of `glibc`: some native packages break or slow down |
| `distroless` | very small | no shell or package manager: safest, harder to debug |
| `scratch` | zero | only for static binaries |

## A frontend example

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

The final image has no Node.js at all, only nginx and static files.

## Extra tricks

- `docker build --target build .` stops at a stage, handy for running tests in CI.
- `COPY --from=nginx:1.27 /etc/nginx/nginx.conf .` copies from any image.
- `RUN --mount=type=cache,target=/root/.npm npm ci` keeps the package cache between builds without putting it in a layer.
