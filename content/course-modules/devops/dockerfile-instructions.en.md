A **Dockerfile** is a text recipe: each instruction is one step of building an image.

```dockerfile
FROM node:22-alpine              # base image
WORKDIR /app                     # working folder (created if missing)
COPY package*.json ./            # manifest first, for the cache
RUN npm ci --omit=dev            # runs at BUILD time
COPY . .                         # then the source
ENV NODE_ENV=production          # environment variable
EXPOSE 3000                      # documentation: the app's port
USER node                        # don't run as root
CMD ["node", "server.js"]        # runs when the container STARTS
```

## The instructions

| Instruction | What it does |
| --- | --- |
| `FROM` | the base image; always first (only `ARG` may precede it) |
| `WORKDIR` | sets the folder for everything below |
| `COPY` | copies files from the build context |
| `RUN` | executes a command while building and saves a layer |
| `ENV` | a variable in the build **and** in the container |
| `ARG` | a variable for the build only |
| `EXPOSE` | documents a port, publishes nothing |
| `USER` | the user for the following steps and the container |
| `ENTRYPOINT`, `CMD` | what starts |
| `HEALTHCHECK` | how Docker tests that the app is alive |

## COPY or ADD?

Use `COPY`. `ADD` also unpacks archives and downloads URLs, and that magic surprises people.

## CMD or ENTRYPOINT?

- `CMD` is the default command, easily replaced: `docker run image other-command`.
- `ENTRYPOINT` is the fixed command, and `CMD` becomes its default **arguments**.

```dockerfile
ENTRYPOINT ["python", "cli.py"]
CMD ["--help"]
```

`docker run tool` runs `python cli.py --help`; `docker run tool export` runs `python cli.py export`.

## Exec form and shell form

```dockerfile
CMD ["node", "server.js"]   # exec form: node is PID 1
CMD node server.js          # shell form: /bin/sh -c "node server.js"
```

With the shell form PID 1 is `sh`, which usually doesn't pass SIGTERM on. The app never hears "please stop", and after 10 seconds it is killed. **Always use the exec form** (JSON, with double quotes). For the same reason write `CMD ["node", "server.js"]` rather than `npm start`.

## ARG is not for secrets

Values of `ARG` and `ENV` are visible in `docker history` and `docker inspect`. For build-time secrets use a secret mount, which leaves no trace in the layers:

```dockerfile
RUN --mount=type=secret,id=npm_token \
    NPM_TOKEN=$(cat /run/secrets/npm_token) npm ci
```
