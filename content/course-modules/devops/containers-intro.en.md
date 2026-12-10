A **container** is an ordinary Linux process that has been isolated from the others: it sees its own files, network and process list. Together with the application it carries every library it needs, so it runs the same on a laptop, in CI and in production.

## Containers and virtual machines

```text
   Virtual machines                    Containers
 ┌───────┐ ┌───────┐            ┌───────┐ ┌───────┐ ┌───────┐
 │ app A │ │ app B │            │ app A │ │ app B │ │ app C │
 │ libs  │ │ libs  │            │ libs  │ │ libs  │ │ libs  │
 │ OS    │ │ OS    │            └───────┘ └───────┘ └───────┘
 └───────┘ └───────┘            ┌───────────────────────────┐
 ┌─────────────────┐            │  container runtime        │
 │   hypervisor    │            │  one shared host kernel   │
 └─────────────────┘            └───────────────────────────┘
```

| | Virtual machine | Container |
| --- | --- | --- |
| Contains | a whole operating system | the app and its libraries |
| Size | gigabytes | tens of megabytes |
| Starts in | tens of seconds | under a second |
| Isolation | strong (own kernel) | weaker (shared kernel) |

## How isolation works

Two features of the Linux kernel:

- **Namespaces** limit what a process can *see*: `pid` (processes), `net` (network), `mnt` (files), `user`, `uts` (hostname).
- **cgroups** limit what it can *use*: CPU, memory, I/O.

That is why containers are "not small VMs". It also explains two facts interviewers like:

- On Windows and macOS Docker Desktop quietly runs a Linux virtual machine.
- A process inside is visible on the host with `ps`, and a container ends when its **main process (PID 1)** ends.

## The words

- **Image**: a read-only template, the package. Like a class.
- **Container**: a running instance of an image. Like an object.
- **Registry**: a server that stores images (Docker Hub, GHCR, ECR, ACR).
- **Dockerfile**: the recipe for building an image.
- **Docker Engine**: the daemon (`dockerd`) that builds and runs; the `docker` command talks to it.

The formats are standardized by the **OCI**, so an image built with Docker also runs under containerd, Podman or Kubernetes.

## Try it

```bash
docker run hello-world
docker run -d --name web -p 8080:80 nginx:1.27
curl localhost:8080
docker rm -f web
```

The second command says: take the image `nginx:1.27` (download if needed), start a container named `web` in the background (`-d`) and forward port 8080 of my machine to port 80 of the container.
