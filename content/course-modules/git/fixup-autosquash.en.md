On `feature/auth` you committed `Add login form` and then `Add password reset`. Now you notice a typo **in the older commit**: `login.html` says `Logn` instead of `Login`. The branch is not pushed yet.

Fix it so that the typo never appears in history:

1. Correct `login.html` (`Logn` → `Login`).
2. Commit the fix as a **fixup** of `Add login form`.
3. Fold the fixup into its target with an interactive rebase onto `main` with autosquash.

**Goal:** `feature/auth` has exactly two commits on top of `Initial commit`: `Add login form` (adding `login.html` that already says `<form>Login</form>`) and `Add password reset`. No `fixup!` commit is left. `main` is unchanged, HEAD is on `feature/auth`, the working tree is clean.

Hint: `git commit -a --fixup <commit>` then `git rebase -i --autosquash main`.
