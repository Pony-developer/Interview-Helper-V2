`git revert <commit>` creates a **new commit that undoes** the changes of an existing one. History is not rewritten: the bad commit stays, followed by its antidote.

```bash
git revert 9d8e7f6
git revert --no-edit HEAD~1      # keep the default message, don't open the editor
```

```text
before:  A ◄── B ◄── C ◄── D   ◄── main        (C is bad, already pushed)
after:   A ◄── B ◄── C ◄── D ◄── C⁻¹   ◄── main
```

The default message explains itself:

```text
Revert "Change checkout button color"

This reverts commit 4a9b8c7e1f….
```

## Why revert on shared branches

Everyone already has `C`. A reset would remove it from your branch only, and pushing that needs a force push that breaks every clone. A revert is just one more commit: push it normally, teammates pull it normally, CI and deployment pipelines see an ordinary change. In regulated environments (and most Dynamics 365 projects) the audit trail of "deployed, found broken, reverted" is exactly what you want.

## Reverting several commits

```bash
git revert --no-edit C D            # one revert commit per commit (newest first is safest)
git revert -n C D && git commit -m "Revert the checkout redesign"   # one combined commit
git revert HEAD~3..HEAD             # a range
```

Conflicts are handled like cherry-pick: resolve, `git add`, `git revert --continue` (or `--abort`).

## Reverting a merge

A merge commit has two parents, so Git must know which side to keep:

```bash
git revert -m 1 <merge-commit>
```

`-m 1` keeps the first parent (the branch merged into, e.g. `main`) and undoes everything the merged branch brought in.

A trap: after reverting a merge, merging the same branch again **won't** bring its old commits back, because Git sees them as already merged. To re-introduce the feature, **revert the revert** (`git revert <revert-commit>`), then merge new work.

## Revert vs reset, in one line

**Reset** moves your branch back as if commits never happened (local history only). **Revert** adds a commit that undoes another (safe for shared history).
