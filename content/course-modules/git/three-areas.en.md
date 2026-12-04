The single most useful picture of Git: your changes move through **three areas**.

```text
 working tree          staging area (index)        repository (.git)
 ────────────          ────────────────────        ─────────────────
 the files you   git add    the snapshot you   git commit   permanent history
 edit and see   ───────►    are preparing     ──────────►   of snapshots
                ◄───────                      ◄──────────
              git restore                     git restore --staged
```

- **Working tree**: ordinary files on disk. Edit them with any tool.
- **Staging area (index)**: the draft of the next commit. `git add` copies a file's current content into it.
- **Repository**: the `.git` folder with every commit ever made. `git commit` turns the staging area into a new commit.

## Why a staging area?

Because a working session rarely produces one clean change. You fixed a bug, renamed a variable and left a debug line. Staging lets you commit **exactly** the parts that belong together:

```bash
git add src/checkout.js        # only the bug fix
git commit -m "Fix total when the cart is empty"
```

The rest stays in the working tree for another commit (or for `git restore`).

## The life of a file

```text
untracked ──git add──► staged ──git commit──► committed (unmodified)
                          ▲                          │ edit
                          └────────git add───── modified
```

- **Untracked**: Git sees the file but has never stored it. `git add` starts tracking it.
- **Modified**: tracked, changed since the last commit, not staged.
- **Staged**: its new content will be in the next commit.
- **Committed**: the working tree, index and last commit agree.

A file can be staged **and** modified: you staged it, then edited it again. The staged version is what gets committed; run `git add` again to include the newer edits.

## Seeing it

`git status` tells you which area each change is in:

```text
On branch main
Changes to be committed:
	modified:   checkout.js        ← in the index
Changes not staged for commit:
	modified:   README.md          ← only in the working tree
Untracked files:
	notes.txt                      ← Git doesn't track it yet
```

## Starting a repository

```bash
git init            # make the current folder a repository (creates .git)
git clone <url>     # copy an existing repository from a server
```

Everything Git knows lives in `.git`. Delete that folder and the folder is just files again, with no history. Never edit files inside `.git` by hand.
