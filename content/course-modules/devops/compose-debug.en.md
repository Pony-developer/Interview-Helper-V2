A colleague's `compose.yaml` doesn't work and reviewers found security problems too. Fix it without renaming services:

1. The web app looks for the database at `localhost`. Inside a container that is the container itself.
2. The database password is written in the file **twice**. Read it from `${DB_PASSWORD}` in both places.
3. The whole internet can reach the database. Remove its published port.
4. The database loses its data after `docker compose down`. Mount the named volume `mysql-data` at `/var/lib/mysql` and declare it.
5. Both images use `latest`. Pin them: `mysql:8.4` and `ghcr.io/acme/blog:2.1.0`.
6. The nginx config is mounted writable. Mount it read-only (`:ro`).
7. `web` uses up all memory of the server. Limit it to `512m` with `mem_limit`.
