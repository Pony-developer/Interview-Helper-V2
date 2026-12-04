Two price increases were committed on `main`: first apples, then bread. Management changed its mind: `prices.txt` must go back to exactly how it was in the commit `Add prices`, two commits ago.

1. Look at the history of the file (`git log --oneline -- prices.txt`).
2. Bring `prices.txt` back to its version from `Add prices` **without** rewriting history (no reset, no rebase).
3. Commit the result with the message `Restore original prices`.

**Goal:** `main` has four commits: `Add prices`, `Raise apple price`, `Raise bread price` and the new `Restore original prices`, which changes `prices.txt` back to:

```text
apple 10
bread 25
```

The working tree is clean. Hint: `git restore --source=<commit> <file>` or `git show <commit>:<file> > <file>`.
