After rewriting history (amend, rebase, squash) that you already pushed, a normal push is rejected because the server's branch is no longer an ancestor of yours. A **force push** replaces the server's branch with yours.

```bash
git push --force                    # overwrite, whatever is on the server
git push --force-with-lease         # overwrite only if the server is where I last saw it
```

## Why --force is dangerous

```text
you fetched:   server main = A ◄── B
teammate pushes C:            A ◄── B ◄── C
you rebased locally:          A ◄── B'
git push --force              server main = A ◄── B'      (C is gone!)
```

Your teammate's commit `C` disappears from the server. They may not notice until their next pull, and fixing it means digging through reflogs.

## --force-with-lease

`--force-with-lease` checks that the server branch still points where your `origin/feature` says. If someone pushed since your last fetch, it refuses:

```text
 ! [rejected]        feature -> feature (stale info)
```

You fetch, look at what arrived, integrate it, and try again. Make it a habit, or an alias:

```bash
git config --global alias.pushf "push --force-with-lease"
```

(A subtle hole: running `git fetch` in the background updates `origin/…` without you looking, after which the lease passes. Newer Git adds `--force-if-includes` to close it; some IDEs fetch automatically, so stay alert.)

## When force pushing is normal

- Your own feature branch after `rebase main` or an interactive cleanup before review.
- After amending a commit you pushed seconds ago and nobody else uses the branch.

## When it's not

- `main`, `develop`, `release/*`: shared branches. Use `git revert` instead.
- Any branch someone else commits to, unless you agreed on it.

## Protecting branches

Hosting services can forbid force pushes and deletions on important branches: GitHub *branch protection rules* and *rulesets*, Azure DevOps *branch policies* and the "Force push" permission. Protect `main`, `develop` and release branches on day one; then a mistaken `--force` fails instead of rewriting production history.

## If it already happened

The lost commits still exist in the clones that had them (and, for a while, in the pusher's reflog). Whoever has `C` can push it back, or the team re-merges it. Keep calm: Git rarely loses committed work for good.
