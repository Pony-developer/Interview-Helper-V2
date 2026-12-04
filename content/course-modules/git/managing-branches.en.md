## Listing with context

```bash
git branch -v                 # last commit of each branch
git branch -vv                # plus upstream and ahead/behind: [origin/main: ahead 2]
git branch --merged           # branches whose commits are all in HEAD: safe to delete
git branch --no-merged        # branches with work not in HEAD
git branch --merged main      # relative to another branch
```

`--merged` is the quick way to find stale branches after a sprint.

## Renaming

```bash
git branch -m new-name                 # rename the current branch
git branch -m old-name new-name        # rename another branch
git branch -M main                     # force: rename even over an existing name
```

Renaming is local. If the branch was pushed, push the new name and delete the old one on the server (`git push origin -u new-name`, `git push origin --delete old-name`); teammates must re-point their clones.

## Deleting

```bash
git branch -d feature/search   # delete if merged
git branch -D experiment        # delete even if NOT merged (discards its unique commits)
```

`-d` protects you:

```text
error: the branch 'experiment' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D experiment'
```

"Merged" means the branch's commits are reachable from your current branch (or from its upstream). After a **squash merge** or **rebase merge** on the server the commits on main are new copies, so `-d` refuses even though the work is in; that is when `-D` is the right tool.

You can't delete the branch you are on: switch away first.

Deleting a branch removes only the label. The commits remain reachable through the reflog for a while, so a wrong `-D` can still be undone (module "Undoing things").

## Remote branches

```bash
git push origin --delete feature/search    # delete on the server
git fetch --prune                          # forget origin/… branches deleted on the server
git branch -dr origin/feature/search       # forget one remote-tracking branch by hand
```

## Housekeeping habits

- Delete feature branches as soon as they are merged (hosts can do it automatically when a PR completes).
- Run `git fetch --prune` (or set `fetch.prune true`) so `git branch -a` doesn't fill up with ghosts.
- Use `git branch --merged main | grep -v main` to review candidates before deleting in bulk.
