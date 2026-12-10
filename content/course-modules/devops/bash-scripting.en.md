Pipelines, Docker images and cron jobs are full of small shell scripts. Most of their bugs come from the same few habits.

## Strict mode

By default bash **keeps going after an error**. A failed `cd` followed by `rm -rf *` is a classic disaster. Start every script like this:

```bash
#!/usr/bin/env bash
set -euo pipefail
```

- `-e`: stop when a command fails.
- `-u`: using an undefined variable is an error (`rm -rf "$DRI/"` with a typo won't become `rm -rf /`).
- `-o pipefail`: a pipeline fails if **any** command in it fails, not only the last.

## Exit codes

Every command returns a number: **0 is success**, anything else is failure. CI decides red or green only by it.

```bash
if curl -fsS http://localhost:8080/health; then echo "healthy"; fi
make test || exit 1
mkdir build && cd build
```

`curl -f` matters: without it, an HTTP 500 is still exit code 0.

## Variables and quotes

```bash
VERSION="${1:?usage: deploy.sh <version>}"   # required argument
PORT="${PORT:-8080}"                         # default value
FILES=$(git diff --name-only)                # command output
rm -- "$FILE"                                # always quote
```

Without quotes, `rm $FILE` with a file called `my report.txt` deletes `my` and `report.txt`. Rule: **always put double quotes around variables**.

## Cleaning up: trap

```bash
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT      # runs on success, failure and Ctrl+C
```

## Retries

```bash
for attempt in 1 2 3 4 5; do
  curl -fsS "$URL/health" && exit 0
  sleep 5
done
echo "not healthy after 5 attempts" >&2
exit 1
```

## Idempotence

A script is **idempotent** if running it twice gives the same result as running it once. Pipelines retry, so scripts must be safe to repeat:

| Fragile | Idempotent |
| --- | --- |
| `mkdir /app` | `mkdir -p /app` |
| `ln -s a b` | `ln -sfn a b` |
| `echo "x" >> conf` | check first: `grep -qxF "x" conf \|\| echo "x" >> conf` |

Two more habits: run **shellcheck** in CI (it finds most of these bugs), and never print secrets (`set -x` shows every expanded command). When a script grows past ~100 lines, switch to Python or Go.
