## A feature from start to finish, with plain Git

You don't need any extra tool for Git Flow: it is a set of conventions over ordinary commands.

```bash
# start: from the latest develop
git switch develop
git pull
git switch -c feature/cart develop

# work
git add . && git commit -m "Add cart"
git commit -am "Add checkout button"
git push -u origin feature/cart          # share, open a pull request into develop

# finish: merge into develop with a merge commit
git switch develop
git pull
git merge --no-ff feature/cart           # "Merge branch 'feature/cart' into develop"
git push
git branch -d feature/cart
git push origin --delete feature/cart
```

```text
develop   ●───────────────●   ◄── Merge branch 'feature/cart' into develop
           \             /
feature     ●──────────●
          Add cart   Add checkout button
```

## Why --no-ff

Without it, a feature whose `develop` hasn't moved would fast-forward and its commits would look like ordinary `develop` commits. With the merge commit, `git log --first-parent develop` reads as a list of features, and `git revert -m 1 <merge>` removes a whole feature if it has to be pulled from a release.

## Keeping a feature current

Long features drift away from `develop`. Bring `develop` in regularly:

```bash
git switch feature/cart
git merge develop            # safe even if the branch is shared
# or, for a private branch:
git rebase develop           # linear, then git push --force-with-lease
```

## Rules of thumb

- **One feature = one branch = one work item.** Name it after the item: `feature/4821-credit-limit`.
- **Keep features small**: days, not months. Split big stories.
- **Features are merged only into `develop`**, never into `main` or a release branch.
- **Don't start a feature from another feature** unless you must; if you do, merge the base feature first.
- **Delete merged feature branches.** The merge commit keeps the history.

## Pull requests in Git Flow

On GitHub or Azure DevOps you rarely run the final merge yourself: you open a PR from `feature/cart` **into `develop`**, and completing it with the "merge (no fast-forward)" option produces the same `--no-ff` merge commit. Set `develop` as the repository's default PR target so nobody accidentally opens feature PRs into `main`.

## bugfix/*

Bugs found in `develop` before a release are fixed exactly like features, on `bugfix/…` branches (git-flow AVH) or `feature/fix-…` branches. Only bugs in **production** use hotfix branches.
