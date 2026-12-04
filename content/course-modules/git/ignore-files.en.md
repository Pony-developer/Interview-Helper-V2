The repository of a small shop has a problem: `app.log` was committed by mistake, and a build put files into `build/` and `node_modules/`. Fix it:

1. Create a `.gitignore` with exactly these three lines, in this order: `*.log`, `build/`, `node_modules/`.
2. Stop tracking `app.log` but **keep the file on disk**.
3. Commit both changes (the new `.gitignore` and the removal of `app.log` from the repository) as one commit with the message `Ignore logs and build output`.

**Goal:** the new commit adds `.gitignore` and removes `app.log` from the repository; `git status` shows a clean working tree even though `app.log`, `build/app.min.js` and `node_modules/lib.js` still exist (they are ignored).

Tip: `printf "*.log\nbuild/\nnode_modules/\n" > .gitignore` writes all three lines at once. Check the result with `git status` before committing.
