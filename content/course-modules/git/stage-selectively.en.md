You changed two unrelated things: the button colour in `style.css` and e-mail validation in `app.js`. Both changes are in the working tree, nothing is staged yet. Record them as **two separate commits**:

1. Commit only the `style.css` change with the message `Make buttons green`.
2. Then commit the `app.js` change with the message `Validate the email field`.

**Goal:** `main` has `Initial commit`, then `Make buttons green` (changes only `style.css`), then `Validate the email field` (changes only `app.js`). The working tree is clean.

Start with `git status` and `git diff` to see what changed. `git commit -a` would put both changes into one commit, so stage file by file.
