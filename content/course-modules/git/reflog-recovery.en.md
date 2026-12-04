Git almost never deletes a commit right away. Commits that no branch points to any more (after a reset, an amend, a rebase or a deleted branch) stay in the object database for weeks. The **reflog** is how you find them.

## What the reflog is

Every time `HEAD` moves (commit, switch, merge, rebase, reset, pull), Git writes a line to `.git/logs/HEAD`:

```text
$ git reflog
4ab7cbb (HEAD -> main) HEAD@{0}: checkout: moving from feature/report to main
9e8d7c6 HEAD@{1}: commit: Group report by month
1e2f3a4 HEAD@{2}: commit: Add sales report
4ab7cbb (HEAD -> main) HEAD@{3}: checkout: moving from main to feature/report
4ab7cbb (HEAD -> main) HEAD@{4}: commit (initial): Initial commit
```

`HEAD@{n}` means "where HEAD was n moves ago" and works anywhere a commit is expected. Each branch has its own reflog too: `git reflog show main`, `main@{1}`, even `main@{yesterday}`.

## Recipes

**Undo a bad reset or rebase**

```bash
git reflog                       # find the line before the mistake
git reset --hard HEAD@{1}        # or the commit id from that line
git reset --hard ORIG_HEAD       # shortcut: reset/merge/rebase save the old HEAD here
```

**Recover a deleted branch**

```bash
git branch -D feature/report     # oops
git reflog                       # find its last commit (e.g. "commit: Group report by month")
git branch feature/report 9e8d7c6
```

**Recover commits made in detached HEAD**

```bash
git reflog                       # look for "commit:" lines after "checkout: moving from … to <sha>"
git switch -c rescued <sha>
```

**Find the pre-amend version**

```bash
git reflog                       # "commit (amend): …" — the line below is the original
git show HEAD@{1}
```

## Limits

- The reflog is **local**: it isn't pushed or cloned. A teammate can't recover your lost commits from their reflog.
- Entries expire: reachable ones after 90 days, unreachable ones after 30 (`gc.reflogExpire`, `gc.reflogExpireUnreachable`). `git gc` then removes the objects.
- It only records **commits**. Changes that were never committed (wiped by `reset --hard` or `restore`) are not there. Commit early, commit often.

## Last resort

If even the reflog is gone, `git fsck --lost-found` lists dangling commits and blobs that still exist in the database. A stash you dropped by mistake can often be found this way too.
