## git merge --squash

A feature branch often contains commits nobody needs to see: `wip`, `wip 2`, `fix typo`. A **squash merge** takes the combined result of the whole branch and puts it into your index, without creating a merge commit:

```bash
git switch main
git merge --squash feature/newsletter
```

```text
Squash commit -- not updating HEAD
```

Now you write one clean commit:

```bash
git commit -m "Add newsletter signup"
```

```text
before:  A   ◄── main
         ▲
         └── w1 ◄── w2 ◄── w3   ◄── feature/newsletter

after:   A ◄── S   ◄── main               (S = all of w1..w3, one parent)
         ▲
         └── w1 ◄── w2 ◄── w3   ◄── feature/newsletter
```

`S` has **one** parent. Git doesn't record that the feature was merged, so:

- `git branch -d feature/newsletter` refuses ("not fully merged"); use `-D`, the work is in `S`.
- Merging the same branch again later would try to apply its changes again. Squash-merged branches should be deleted, not reused.

## Merge strategies on a hosting service

When completing a pull request, GitHub and Azure DevOps offer:

| Option | Result on main | Good for |
|---|---|---|
| **Merge commit** (`--no-ff`) | all branch commits + a merge commit | full history, revert the feature in one commit |
| **Squash** | one new commit per PR | clean, one-commit-per-feature main |
| **Rebase** (and fast-forward) | branch commits replayed on main, no merge commit | linear history that keeps individual commits |
| **Semi-linear** (Azure DevOps) | rebase, then a merge commit | linear *and* grouped |

There is no universally right answer; teams choose based on what they want `git log main` to look like. What matters is consistency, and branch policies can enforce one strategy.

## Recursive, ort, ours…

The *merge strategy* (`-s`) is how Git computes a three-way merge. Since Git 2.34 the default is **ort** ("Ostensibly Recursive's Twin"), a faster rewrite of the old `recursive`. You rarely choose another, but you will meet:

```bash
git merge -X ours feature     # on conflicting hunks prefer our side (non-conflicting changes still merge)
git merge -X theirs feature   # prefer their side on conflicts
git merge -s ours old-branch  # record a merge but keep our tree entirely (mark a branch as merged)
```

`-X ours` (an option) and `-s ours` (a strategy) are different things, a classic interview trap.

## Squash with care

Squashing loses the individual commits. If a feature's history is meaningful (several independent steps, each reviewed), clean it up with interactive rebase (next module) and merge normally instead.
