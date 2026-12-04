You're on `feature/menu` with unfinished work: `menu.html` is modified and `menu.css` is a new, untracked file. Suddenly the boss notices the README on `main` says `Wellcome`. Fix it without committing your half-done menu:

1. Put **all** your uncommitted work aside, including the untracked `menu.css`.
2. Switch to `main`, fix the typo (`Wellcome` → `Welcome`) and commit it as `Fix welcome typo`.
3. Go back to `feature/menu` and restore your work, leaving the stash list empty.

**Goal:** `main` ends with `Fix welcome typo`; `feature/menu` is unchanged (`Start the menu`); HEAD is on `feature/menu`; `menu.html` is modified again (not committed) and `menu.css` is untracked again; the stash is empty.

Hint: `sed -i 's/Wellcome/Welcome/' README.md` fixes the typo.
