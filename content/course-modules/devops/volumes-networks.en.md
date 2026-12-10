Containers are disposable: delete one and everything written inside is gone. Two things outlive a container: **volumes** for data and **networks** for communication.

## Where data lives

| Kind | Example | Use it for |
| --- | --- | --- |
| **Named volume** | `-v pgdata:/var/lib/postgresql/data` | databases, anything that must survive |
| **Bind mount** | `-v "$(pwd)/src:/app/src"` | development: edit on the host, see it inside |
| **tmpfs** | `--tmpfs /tmp` | secrets and temporary files, in memory only |

```bash
docker volume create pgdata
docker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:17
docker rm -f db          # the volume and the data remain
docker volume ls
```

Add `:ro` to mount read-only: `-v ./nginx.conf:/etc/nginx/nginx.conf:ro`.

A named volume is managed by Docker and portable; a bind mount depends on a path of one particular machine. In production prefer named volumes, and remember that **a volume is not a backup**.

## Networks

| Driver | What it does |
| --- | --- |
| `bridge` | a private network on one host (the default) |
| `host` | no isolation: the container uses the host's network |
| `none` | no network at all |
| `overlay` | a network across several hosts (Swarm) |

On a **user-defined** bridge, containers find each other **by name**:

```bash
docker network create shop
docker run -d --name db  --network shop postgres:17
docker run -d --name api --network shop -p 8080:3000 \
  -e DATABASE_URL=postgres://db:5432/shop shop/api:1.4
```

`api` connects to the host called `db`, and Docker's built-in DNS resolves it. The default `bridge` network has no such DNS, which is one reason to always create your own.

## Two classic traps

1. **`localhost` inside a container is the container itself.** Not your laptop and not the neighbour. To reach another container use its name; to reach the host from Docker Desktop use `host.docker.internal`.
2. **You need `-p` only for access from outside.** Containers on one network talk over the container port directly. The database above publishes no port, so nobody outside can reach it, which is exactly right.

Publishing with `-p 5432:5432` listens on **all** interfaces and may bypass the host firewall. For local debugging bind to your machine only: `-p 127.0.0.1:5432:5432`.
