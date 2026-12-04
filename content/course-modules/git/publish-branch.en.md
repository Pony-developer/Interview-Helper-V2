You cloned the team's documentation repository (look at `git remote -v` and `git branch -vv`). Add an FAQ on a new branch and publish it for review:

1. Create and switch to `feature/faq`.
2. Create `faq.md` with the line `# FAQ` and commit it as `Add FAQ`.
3. Push the branch to `origin` and set it as the branch's **upstream**, so that later `git push` and `git pull` need no arguments.

**Goal:** `feature/faq` has `Add FAQ` on top of `Initial commit` and tracks `origin/feature/faq`; the branch exists on `origin`; `main` is unchanged; HEAD is on `feature/faq`; the working tree is clean.
