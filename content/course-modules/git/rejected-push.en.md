You committed `Document installation` on `main`. Meanwhile a teammate pushed `Add changelog` to the server's `main`, so your push will be rejected.

1. Try `git push` and read the message.
2. Bring in the teammate's commit **with a rebase**, so that `main` stays linear (no merge commit).
3. Push again.

**Goal:** `main` and `origin/main` are the same linear history: `Initial commit` → `Add changelog` → `Document installation`; there is no merge commit; `main` tracks `origin/main` and is up to date with it; the working tree is clean.
