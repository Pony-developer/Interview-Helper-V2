Version `v1.4.0` is in production. On `main` there's already a half-finished feature that mustn't be released. A customer reports that the tax is calculated wrong: `tax.txt` says `19`, but it must be `20`.

Release a fix **without** the unfinished feature:

1. Create the branch `hotfix/1.4.1` **from the tag** `v1.4.0`.
2. Change the content of `tax.txt` to `20` and commit: `Fix the tax rate`.
3. Put the annotated tag **`v1.4.1`** with the message `Release 1.4.1` on this commit.
4. Return to `main` and bring the same fix there with `git cherry-pick hotfix/1.4.1`, otherwise the bug will come back in the next release.

**Goal:** the tag `v1.4.1` contains the fix but not the feature; `main` contains both; you're on `main`.
