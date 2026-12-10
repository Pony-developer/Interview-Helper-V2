Write the commands (no Compose this time) that start a blog on one server:

1. Create the network **`blog`** and the volume **`blog-data`**.
2. Start the database in the background: container **`db`** from `postgres:17`, in the network `blog`, with the volume at `/var/lib/postgresql/data`. The password comes from the shell variable: `-e POSTGRES_PASSWORD="$DB_PASSWORD"`. **Don't publish** its port.
3. Start the application in the background: container **`app`** from `ghcr.io/acme/blog:2.1.0`, in the same network, port `80` of the server → `3000` of the container, `DB_HOST=db`.
4. Both restart by themselves: `--restart unless-stopped`.
5. `app` is limited to **256 MB** of memory and **half** a processor.
6. At the end show the last **50** lines of the application's log.

Continue long commands on the next line with `\`.
