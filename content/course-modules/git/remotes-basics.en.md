A **remote** is another copy of the repository, usually on a server, that you exchange commits with. By convention the one you cloned from is called `origin`.

## Cloning

```bash
git clone https://dev.azure.com/contoso/crm/_git/crm-solutions
git clone git@github.com:contoso/crm-solutions.git my-folder
```

`clone` downloads every commit, creates the `origin` remote, creates **remote-tracking branches** for every server branch (`origin/main`, `origin/develop`…), and creates one local branch, the default (`main`), set to **track** `origin/main`.

HTTPS uses Git Credential Manager (browser sign-in, tokens); SSH uses a key pair you add to your account. Either works; follow your organisation's policy.

## Remote-tracking branches

```text
your clone                         server (origin)
──────────                         ───────────────
main          ◄── yours, moves when YOU commit/merge
origin/main   ◄── a bookmark of   main on the server, moved only by fetch/pull/push
```

`origin/main` is read-only for you: you never commit on it. It answers "what did the server look like the last time I talked to it?". It does **not** update by itself.

```bash
git branch -r               # remote-tracking branches
git branch -vv              # which local branch tracks which, and ahead/behind
git remote -v               # remotes and their URLs
git remote show origin      # detailed state of one remote
```

## fetch: downloading without touching your work

```bash
git fetch                   # update origin/* from the server
git fetch --prune           # and remove origin/* branches deleted on the server
git fetch --all             # every remote
```

`fetch` never changes your local branches or working tree. It's always safe. After it, compare:

```bash
git log --oneline main..origin/main    # what the server has that you don't
git log --oneline origin/main..main    # what you have that the server doesn't
git status                             # "Your branch is behind 'origin/main' by 2 commits"
```

## Working on a server branch

```bash
git switch feature/api          # no local feature/api, but origin/feature/api exists:
                                # Git creates it, tracking origin/feature/api
git switch -c fix origin/main   # a new branch starting at the server's main
```

## Managing remotes

```bash
git remote add upstream https://github.com/original/project.git   # e.g. a fork's source
git remote rename origin old-origin
git remote set-url origin git@github.com:contoso/crm-solutions.git
git remote remove upstream
```

Forks commonly have two remotes: `origin` (your fork, where you push) and `upstream` (the original, which you fetch from).

## A mental model

Think of three kinds of branches: **local** (`main`), **remote-tracking** (`origin/main`, your last snapshot of the server) and the **server's** own branch. `fetch` updates the middle one from the server; `merge`/`rebase` (or `pull`) moves your local branch; `push` updates the server and the middle one.
