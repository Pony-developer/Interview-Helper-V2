The shop's `main` is already pushed to `origin` and teammates use it. The commit `Change checkout button color` made the button invisible. `Add FAQ page` came after it and must stay.

1. Undo `Change checkout button color` **without rewriting history**, keeping Git's default revert message.
2. Push `main` to `origin`.

**Goal:** `main` (and `origin/main`) end with a new commit `Revert "Change checkout button color"` (Git's default message, including the "This reverts commit …" line) that changes `checkout.css` back to `button: blue`; the four earlier commits are unchanged; the working tree is clean.

Hint: `git revert --no-edit <commit>`; find the commit with `git log --oneline`.
