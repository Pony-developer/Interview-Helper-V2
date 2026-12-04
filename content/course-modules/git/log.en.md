`git log` lists commits, newest first, starting from the current commit and following parents back to the beginning.

```text
commit 3f2a9c1e5b... (HEAD -> main, origin/main)
Author: Olena Koval <olena@contoso.com>
Date:   Tue Dec 1 10:24:00 2026 +0200

    Fix rounding of order totals in the cart
```

## The everyday views

```bash
git log --oneline                    # one line per commit
git log --oneline --graph --all      # every branch, drawn as a graph
git log -5                           # only the last 5
git log --stat                       # which files each commit changed
git log -p                           # full patches
```

`--graph --all` is the one to remember. It shows how branches split and join:

```text
*   7c1d2e0 (HEAD -> main) Merge branch 'feature/cart'
|\
| * 4a9b8c7 (feature/cart) Show cart total
| * 1e2f3a4 Add cart
* | 9d8e7f6 Add license
|/
* 0a1b2c3 Initial commit
```

Each `*` is a commit; the lines are parent links. The labels in brackets are **refs**: branches, tags, `HEAD`, remote branches.

## Filtering

```bash
git log --author="Olena"             # by author
git log --grep="rounding"            # by words in the message
git log --since="2 weeks ago"        # by date (also --until)
git log -- src/Plugins/              # only commits that touched a path
git log -S "CalculateTotal"          # commits that added or removed this text ("pickaxe")
git log --merges / --no-merges       # only merges / skip merges
git log --first-parent main          # main's own story: merges, not the feature commits
```

## Ranges

```bash
git log main..feature      # on feature, not yet on main  ("what will this PR bring?")
git log feature..main      # on main, missing from feature ("what did I miss?")
git log main...feature     # on either, not on both
git log origin/main..main  # local commits not pushed yet
```

`A..B` means "reachable from B, but not from A". It is the most useful question you can ask Git before merging or pushing.

## Formatting

```bash
git log --pretty=format:"%h %an %ar %s"
```

`%h` short hash, `%an` author, `%ar` relative date, `%s` subject. Many people put their favourite format in an alias (`git lg`).

## Related commands

- `git show <commit>`: one commit with its patch (next lecture).
- `git blame file`: who last changed each line, and in which commit.
- `git shortlog -sn`: commits per author, for release notes or curiosity.
