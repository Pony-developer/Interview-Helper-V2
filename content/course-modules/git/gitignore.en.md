Some files must never be committed: build output, dependencies you can restore, logs, editor settings, and above all **secrets**. A `.gitignore` file tells Git to stop showing them as untracked and to skip them in `git add .`.

## Patterns

```text
# comments start with #
*.log              # any .log file, in any folder
build/             # a folder named build, anywhere (trailing / = folders only)
/config.local.json # only at the repository root (leading /)
docs/*.pdf         # pdf files directly inside docs/
**/temp            # temp at any depth
!keep.log          # exception: do track keep.log
```

Rules are read top to bottom; a later rule overrides an earlier one, and `!` re-includes a file. A pattern without a slash matches a name at any depth; a pattern with a slash is relative to the `.gitignore` file's folder.

## Typical .NET / Dynamics 365 ignores

```text
bin/
obj/
*.user
.vs/
*.zip                 # exported solution packages: build them in the pipeline
packages/
appsettings.Development.json
*.snk.pub
```

GitHub keeps ready-made templates (github/gitignore) for Visual Studio, Node, Python and more; `dotnet new gitignore` writes the .NET one.

## Ignoring does not untrack

`.gitignore` only affects **untracked** files. If `app.log` was committed before, adding `*.log` changes nothing: Git keeps tracking it. Untrack it while keeping it on disk:

```bash
git rm --cached app.log
git commit -m "Stop tracking the log"
```

For a whole folder: `git rm -r --cached bin/`.

## Other places for ignore rules

- `.git/info/exclude`: like .gitignore, but local to your clone and never committed.
- A global file for your own machine's junk (`.DS_Store`, `Thumbs.db`, IDE folders):

```bash
git config --global core.excludesFile ~/.gitignore_global
```

## Debugging

```bash
git check-ignore -v build/app.dll    # which rule ignores this file?
git status --ignored                  # list ignored files too
git add -f vendor/lib.dll             # add an ignored file anyway (rarely a good idea)
```

## Secrets

A `.gitignore` entry prevents accidents; it does not remove a secret that was already committed. Anything pushed must be treated as leaked: **rotate the secret first**, then clean history if your policy requires it. Keep connection strings and client secrets for Dataverse in user secrets, environment variables or a key vault, never in the repository.
