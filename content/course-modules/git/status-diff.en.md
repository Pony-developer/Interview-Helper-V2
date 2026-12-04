## git status

Run it constantly: it is free and tells you where you are.

```text
On branch feature/cart
Your branch is ahead of 'origin/feature/cart' by 1 commit.

Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
	new file:   cart.js

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   README.md

Untracked files:
	notes.txt
```

Read it top to bottom: the branch, how it relates to its remote, then the three areas. Git even prints the command that moves a change in either direction.

### Short format

```bash
git status -s      # or -sb to include the branch line
```

```text
## feature/cart...origin/feature/cart [ahead 1]
A  cart.js
 M README.md
MM app.js
?? notes.txt
```

Two columns: the **left** is the index (staged), the **right** the working tree. `A` added, `M` modified, `D` deleted, `??` untracked, `UU` conflict. `MM` means: some changes staged, more made afterwards.

## git diff

```bash
git diff                 # working tree vs index: what you have NOT staged
git diff --staged        # index vs last commit: what WILL be committed (alias --cached)
git diff HEAD            # working tree vs last commit: everything
git diff main feature    # two branches (or any two commits)
git diff --stat          # just a summary per file
git diff -- src/app.js   # limit to a path
```

Reading a patch:

```diff
diff --git a/prices.txt b/prices.txt
--- a/prices.txt
+++ b/prices.txt
@@ -1,3 +1,3 @@
 apple 10
-bread 25
+bread 27
 milk 30
```

`---` is the old version, `+++` the new one. `@@ -1,3 +1,3 @@` says the hunk starts at line 1 and spans 3 lines in both. Lines starting with `-` were removed, `+` added, a space means unchanged context.

A common surprise: `git diff` shows nothing after `git add`. The change is now staged, so look at `git diff --staged`.

## Before every commit

```bash
git status
git diff --staged
```

Two seconds that catch the stray `console.log`, the secret in a config file and the half-finished refactoring that doesn't belong in this commit.
