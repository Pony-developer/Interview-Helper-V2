This deployment script has failed in production in three different ways: it continued after a failed download, it ran `rm -rf` with an empty variable, and it reported success while the site was down.

Rewrite it as a safe script:

1. Keep the bash shebang and turn on **strict mode** on one line: exit on error, undefined variables are errors, pipelines fail if any part fails.
2. `VERSION` is the **first argument and is required**: use `${1:?...}` with a usage message.
3. `PORT` comes from the environment and **defaults** to `8080`.
4. Work in a temporary folder made by `mktemp -d`, removed by a **trap on EXIT**.
5. Put **double quotes** around every variable you use in `curl`, `tar`, `ln` and `rm`.
6. `curl` must **fail on HTTP errors** (`-f`).
7. Creating the release folder and switching the `current` link must be **idempotent** (`mkdir -p`, `ln -sfn`).
8. At the end check `http://localhost:$PORT/health` **in a loop**; if it never answers, `exit 1`.
