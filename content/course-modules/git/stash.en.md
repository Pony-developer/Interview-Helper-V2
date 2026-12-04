You're halfway through a feature when an urgent bug comes in. The work isn't ready to commit, and Git won't let you switch branches if your changes collide with the other branch. **`git stash`** puts your uncommitted changes on a shelf and gives you a clean working tree.

```bash
git stash                       # save tracked changes (staged and unstaged), clean the tree
git stash -u                    # also untracked files (-a: also ignored ones)
git stash push -m "menu draft"  # with a description
git stash push -- src/menu.js   # only some paths
git stash -k                    # keep the staged changes in place (--keep-index)
```

```text
Saved working directory and index state WIP on feature/menu: 3f2a9c1 Start the menu
```

## Getting it back

```bash
git stash list                  # stash@{0} is the newest
git stash show -p stash@{1}     # what's inside
git stash pop                   # apply the newest and drop it from the list
git stash apply stash@{1}       # apply, but keep it in the list
git stash drop stash@{1}        # delete one entry
git stash clear                 # delete all (careful)
git stash branch fix/menu       # new branch from the commit you stashed on, apply, drop
```

`pop` and `apply` can be run on **any** branch: a stash is a set of changes, not tied to the branch it came from.

## The urgent-fix routine

```bash
git stash -u                      # shelve, including new files
git switch main
# fix, test
git commit -am "Fix welcome typo"
git switch feature/menu
git stash pop                     # back to where you were
```

## Conflicts on pop

If the branch changed the same lines in the meantime, applying the stash conflicts like a merge. Resolve the files and `git add` them. With `pop`, a conflicted stash is **not** dropped ("The stash entry is kept in case you need it again"): drop it yourself once you're done.

## Under the hood

A stash is stored as commits (one for the working tree, one for the index, one for untracked files) referenced by `refs/stash`. That is why a dropped stash can often be recovered with `git fsck` for a while.

## Stash habits

- Name your stashes (`-m`). `stash@{3}: WIP on main` tells you nothing a week later.
- Stash is a short-term shelf. For anything you'll need tomorrow, commit to a branch (`git switch -c wip/menu && git commit -am "WIP"`): branches are visible, pushable and harder to lose.
- Remember `-u`: new files are left behind by a plain `git stash`.

## Alternatives

- `git worktree add ../hotfix main`: a second working folder on another branch, no stashing needed (module "Beyond the basics").
- A quick WIP commit you later amend or squash.
