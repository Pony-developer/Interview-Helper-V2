A handful of commands covers almost all daily work with Docker.

## Life of a container

```bash
docker run -d --name api -p 8080:3000 -e LOG_LEVEL=debug shop/api:1.4
docker ps                 # running containers;  -a also shows stopped ones
docker logs -f api        # what it printed to stdout/stderr
docker exec -it api sh    # a shell inside the running container
docker stop api           # SIGTERM, then SIGKILL after 10 seconds
docker rm api
```

Flags of `docker run` to know by heart:

| Flag | Meaning |
| --- | --- |
| `-d` | run in the background |
| `-p 8080:3000` | host port : container port |
| `-e NAME=value`, `--env-file` | environment variables |
| `-v data:/var/lib/app` | mount a volume |
| `--name` | a readable name |
| `--rm` | delete the container when it exits |
| `-it` | interactive terminal |
| `--restart unless-stopped` | start again after a crash or reboot |
| `-m 512m --cpus 1` | limit memory and CPU |

## Images

```bash
docker build -t shop/api:1.4 .    # build from the Dockerfile in this folder
docker images
docker history shop/api:1.4       # its layers and their sizes
docker pull / docker push
docker image prune                # remove dangling images
docker system df                  # what takes the disk space
```

## When a container doesn't work

1. `docker ps -a`: is it running? What exit code?
2. `docker logs <name>`: the answer is here nine times out of ten.
3. `docker inspect <name>`: ports, mounts, environment, network.
4. `docker exec -it <name> sh`: look inside.
5. The image has no shell or exits at once? `docker run -it --entrypoint sh <image>`.

Exit codes worth recognising:

| Code | Meaning |
| --- | --- |
| 0 | finished normally (perhaps the main command simply ended) |
| 1 | the application failed |
| 125 | `docker run` itself failed |
| 126 / 127 | command can't be executed / not found |
| 137 | 128 + 9: SIGKILL, very often **out of memory** |
| 143 | 128 + 15: SIGTERM, stopped normally |

## ENTRYPOINT, CMD and run

Everything after the image name replaces `CMD`:

```bash
docker run shop/api:1.4                  # the default command
docker run shop/api:1.4 npm run migrate  # another one, same image
```

## "It starts and immediately stops"

A frequent beginner question. A container lives as long as its main process, so a service that goes to the background (`service nginx start`) ends at once. Run it in the foreground: `nginx -g "daemon off;"`.
