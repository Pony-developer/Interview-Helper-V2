## git add: choosing what goes into the commit

```bash
git add README.md            # one file
git add src/ docs/           # whole folders
git add .                    # everything changed or new under the current folder
git add -A                   # everything in the repository, including deletions
git add -u                   # only files Git already tracks (no new files)
git add -p                   # pick individual hunks interactively (real Git)
```

`git add` stores the file's content **as it is now**. Edit the file again and the newer edit is not staged until you `git add` it again.

Deleting and renaming are changes too:

```bash
git rm old.txt               # delete the file and stage the deletion
git rm --cached secret.env   # stop tracking, keep the file on disk
git mv draft.md guide.md     # rename (same as mv + git add -A)
```

## git commit: recording the snapshot

```bash
git commit -m "Add the shopping cart"
```

```text
[main 3f2a9c1] Add the shopping cart
 2 files changed, 41 insertions(+)
 create mode 100644 cart.js
```

Git prints the branch, the short id of the new commit, its subject and a summary of the changes.

Useful variants:

```bash
git commit                      # opens your editor for a longer message
git commit -m "Subject" -m "Body paragraph explaining why."
git commit -a -m "Fix typo"     # stage all TRACKED changes, then commit
git commit --amend              # redo the last commit (module "Rewriting history")
```

`-a` is handy but blind: it never includes new (untracked) files and it includes every modification, including the debug line you forgot. Prefer looking at `git status` first.

## A commit is a snapshot of the index

The commit contains exactly what is in the staging area, not what is in your working tree:

```bash
echo "v1" > app.txt && git add app.txt
echo "v2" > app.txt              # edited after staging
git commit -m "Add app"          # commits "v1"!
git status                       # app.txt: modified (v2 is still uncommitted)
```

## Nothing to commit

If the index matches the last commit, Git refuses:

```text
On branch main
nothing to commit, working tree clean
```

or, when you forgot to stage:

```text
no changes added to commit (use "git add" and/or "git commit -a")
```

## A good rhythm

1. Make one logical change.
2. `git status` and `git diff` to review it.
3. `git add` exactly that change.
4. `git commit -m` with a message that says what and why.

Small, focused commits are easier to review, to revert and to find with `git log` or `git bisect` months later.
