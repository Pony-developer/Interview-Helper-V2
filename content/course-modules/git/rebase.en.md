`git rebase` moves a series of commits onto a new base by **replaying** them one by one.

```text
before:  A ◄── B ◄── E   ◄── main
               ▲
               └── C ◄── D   ◄── feature (HEAD)

git rebase main

after:   A ◄── B ◄── E ◄── C' ◄── D'   ◄── feature (HEAD)
                     ▲
                    main
```

Git takes the commits that are on `feature` but not on `main` (`C`, `D`), checks out `main`, and re-applies each change as a new commit (`C'`, `D'`). Same changes, same messages, **new ids**, new parents. The old `C` and `D` remain in the reflog.

## Why rebase?

- **Linear history**: after the rebase `main` can fast-forward to `feature`; no merge commit, `git log` reads like a story.
- **Up-to-date branch**: you test your work on top of the latest `main` before the pull request.
- **Simpler reviews**: the PR diff contains only your changes.

```bash
git switch feature/cart
git rebase main
git switch main
git merge feature/cart        # fast-forward
```

## Conflicts during a rebase

Each replayed commit can conflict, just like a merge. Git stops at that commit:

```text
CONFLICT (content): Merge conflict in cart.js
error: could not apply 1e2f3a4... Add cart
hint: Resolve all conflicts manually, mark them as resolved with
hint: "git add/rm <conflicted_files>", then run "git rebase --continue".
```

```bash
# edit cart.js
git add cart.js
git rebase --continue     # next commit
git rebase --skip         # drop this commit entirely
git rebase --abort        # everything back as before the rebase
```

During a rebase "ours" is the branch being rebuilt (main + what's replayed so far) and "theirs" is the commit being applied: the reverse of what you might expect.

## The golden rule

**Never rebase commits that other people already have.** Rebasing creates new commits; if `C` and `D` were pushed and a colleague built on them, their history and yours now disagree, and they'll get duplicate commits and conflicts.

Safe: your local commits, your own feature branch before (or, with `--force-with-lease`, after) pushing it, as long as nobody else works on it.
Not safe: `main`, `develop`, release branches, any branch someone else pulls from.

## Merge or rebase?

| | merge | rebase |
|---|---|---|
| history | true record, with merge commits | linear, rewritten |
| commit ids | unchanged | new |
| conflicts | resolved once | possibly per replayed commit |
| safe on shared branches | yes | no |

A common team rule: **rebase your private feature branch onto the target to stay current; merge (or squash/rebase-merge via a PR) into the shared branch.**

## Useful forms

```bash
git rebase main feature/cart          # switch to feature/cart and rebase it onto main
git rebase --onto main dev feature    # move commits dev..feature onto main
git pull --rebase                     # fetch + rebase local commits onto the remote branch
```

`--onto` solves "I branched from the wrong branch": it takes the commits after `dev` and replants them on `main`.
