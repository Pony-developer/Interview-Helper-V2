Two commands cover most "undo" needs before anything is shared: `git restore` for **files**, `git reset` for **commits**.

## git restore: files

```bash
git restore app.js                    # discard working-tree changes (back to the index version)
git restore --staged app.js           # unstage: index back to HEAD, keep the edit in the working tree
git restore --staged --worktree app.js   # both: as in the last commit
git restore --source=HEAD~3 app.js    # take the file from another commit
git restore .                         # discard ALL unstaged changes (careful)
```

`git restore app.js` throws your edits away; Git can't bring them back because they were never committed. Before older tutorials' `git checkout -- app.js` (same thing), stop and check `git diff`.

## git reset: moving the branch

`git reset <commit>` moves the **current branch** to `<commit>`. The three modes decide what happens to the index and working tree:

```text
            branch moves   index           working tree
--soft      yes            unchanged       unchanged      → undone commits' changes are STAGED
--mixed     yes            = <commit>      unchanged      → changes are UNSTAGED (default)
--hard      yes            = <commit>      = <commit>     → changes are GONE
```

```text
before:  A ◄── B ◄── C   ◄── main

git reset --soft HEAD~2

after:   A   ◄── main        index & files still contain B's and C's changes
         (B and C are only in the reflog now)
```

### Typical uses

```bash
git reset --soft HEAD~1        # "uncommit": redo the last commit differently
git reset --soft HEAD~3        # turn the last three commits into one (then git commit)
git reset HEAD~1               # uncommit and unstage: re-stage selectively, split into commits
git reset --hard HEAD          # throw away all uncommitted changes to tracked files
git reset --hard origin/main   # make the local branch exactly like the remote
git reset app.js               # path form = unstage (same as git restore --staged app.js)
```

### --hard deserves respect

`--hard` overwrites the working tree. Uncommitted changes to tracked files are lost for good. **Committed** work is still recoverable from the reflog (`git reset --hard ORIG_HEAD` or `HEAD@{1}`), uncommitted work is not. Untracked files are left alone (`git clean` removes them).

## Reset vs revert vs restore

| Need | Command |
|---|---|
| Throw away edits to a file | `git restore <file>` |
| Unstage a file | `git restore --staged <file>` |
| Undo local, unpushed commits | `git reset` (soft / mixed / hard) |
| Undo a commit that is already shared | `git revert` (next lecture) |

## git clean

Removes **untracked** files:

```bash
git clean -n      # dry run: what would be removed
git clean -f      # remove untracked files
git clean -fd     # and untracked folders
git clean -fdx    # and ignored files too (build output) — a "fresh clone" state
```

Always run `-n` first.
