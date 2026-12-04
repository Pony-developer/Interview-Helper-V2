Merging brings the work of one branch into another. You always merge **into the branch you are on**:

```bash
git switch main
git merge feature/profile
```

Git picks one of two outcomes.

## Fast-forward

If `main` hasn't moved since the feature branched off, `main` is an ancestor of the feature. There is nothing to combine: Git just moves the `main` pointer forward.

```text
before:  A ◄── B   ◄── main
               ▲
               └── C ◄── D   ◄── feature

after:   A ◄── B ◄── C ◄── D   ◄── main, feature
```

```text
Updating 3f2a9c1..9d8e7f6
Fast-forward
 profile.txt | 2 ++
```

No new commit is created; history stays linear.

## Three-way merge

If both branches have new commits, Git finds their **merge base** (the last common commit) and combines the two sets of changes relative to it. The result is a **merge commit** with two parents:

```text
before:  A ◄── B ◄── E   ◄── main
               ▲
               └── C ◄── D   ◄── feature

after:   A ◄── B ◄── E ◄──── M   ◄── main
               ▲            /
               └── C ◄── D ◄     ◄── feature
```

```text
Merge made by the 'ort' strategy.
 profile.txt | 2 ++
```

"Three-way" because Git compares three snapshots: base, ours (`main`), theirs (`feature`). For each file: changed on one side only → take that change; changed identically → fine; changed differently in the same place → **conflict** (next lecture).

The default message is `Merge branch 'feature'` (Git adds `into develop` when the target isn't `main`/`master`). Without `-m`, real Git opens your editor so you can extend it.

## Choosing the behaviour

```bash
git merge feature              # fast-forward if possible, otherwise a merge commit
git merge --no-ff feature      # always create a merge commit
git merge --ff-only feature    # only fast-forward; fail otherwise
git merge --squash feature     # combine everything into the index, no merge commit (later)
git merge --abort              # back out of a merge in progress
```

### Why --no-ff?

A fast-forward erases the fact that a feature existed: its commits look like they were made directly on `main`. A merge commit keeps the feature grouped:

```text
*   Merge branch 'feature/profile'     ← one commit to revert the whole feature
|\
| * Add avatar to profile
| * Add profile page
|/
* Initial commit
```

Git Flow uses `--no-ff` for exactly this reason. Teams that prefer a linear history do the opposite: rebase first, then `--ff-only`.

### Why --ff-only?

It guarantees you never create an accidental merge commit, e.g. when updating your local `main` from `origin/main` (`git pull --ff-only`).

## After merging

```bash
git branch -d feature/profile      # the label is no longer needed
git log --oneline --graph
```

The commits remain in history through `main`; only the branch name is gone.
