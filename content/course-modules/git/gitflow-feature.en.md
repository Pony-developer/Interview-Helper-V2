The shop repository has only `main` with `Initial commit`. Set it up for Git Flow and ship a small feature with the **git flow** tool:

1. Initialise git-flow with the default branch names and prefixes.
2. Start the feature `newsletter`.
3. Create `newsletter.html` with the line `<form>newsletter</form>` and commit it as `Add newsletter form`.
4. Finish the feature.

**Goal:** branches `main` (at `Initial commit`) and `develop`; `develop` contains `Add newsletter form` right after `Initial commit`; `feature/newsletter` no longer exists; HEAD is on `develop`; the working tree is clean.

Look at the graph after `finish`: why is there no merge commit this time? (Re-read the `finish` rule in the previous lecture.)
