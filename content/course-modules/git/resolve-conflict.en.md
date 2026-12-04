On `main` the price of bread went up to 27; on `feature/discount` it went down to 20 and cheese was added. Merge the feature into `main`. Both branches changed the same line, so there will be a conflict.

1. Run `git merge feature/discount` and look at the conflict (`git status`, `cat prices.txt`).
2. Resolve it: the business agreed on `bread 22`. The final file must be exactly:

```text
apple 10
bread 22
milk 30
cheese 50
```

3. Mark the file resolved and finish the merge **with Git's default message** (`Merge branch 'feature/discount'`).
4. Delete the `feature/discount` branch.

**Goal:** `main` ends with the merge commit `Merge branch 'feature/discount'` (parents: `Bread got more expensive` and `Discount on bread, add cheese`), `prices.txt` has the content above, only `main` remains and the working tree is clean.

Tip: `git commit --no-edit` (or `git merge --continue`) finishes the merge with the prepared message.
