`git rebase -i` lets you edit a series of commits before sharing them: reorder, combine, reword, drop. It is how a messy branch becomes a clean pull request.

```bash
git rebase -i main          # commits on this branch since main
git rebase -i HEAD~4        # the last four commits
```

Git opens a **todo list** in your editor, oldest first:

```text
pick 1e2f3a4 Add login form
pick 7b8c9d0 Fix typo in login form
pick 4a5b6c7 Add password reset
pick 9d8e7f6 wip

# p, pick   = use commit
# r, reword = use commit, but edit the message
# e, edit   = use commit, but stop to amend it
# s, squash = meld into the previous commit, combine the messages
# f, fixup  = meld into the previous commit, keep only the previous message
# d, drop   = remove commit
```

Edit the verbs and order, save, close:

```text
pick 1e2f3a4 Add login form
fixup 7b8c9d0 Fix typo in login form
pick 4a5b6c7 Add password reset
drop 9d8e7f6 wip
```

Result: two clean commits, `Add login form` (with the typo fix inside) and `Add password reset`.

- **reword** stops to let you rewrite a message.
- **edit** stops after applying the commit so you can amend it, or split it (`git reset HEAD~1`, then several commits), then `git rebase --continue`.
- Moving lines reorders commits; deleting a line drops a commit.
- `git rebase --abort` at any moment restores everything.

## fixup commits and --autosquash

Instead of remembering to edit the todo list, mark a fix for an older commit when you make it:

```bash
git commit --fixup 1e2f3a4          # message: "fixup! Add login form"
git commit --squash 1e2f3a4         # "squash! Add login form": combine messages
git rebase -i --autosquash main     # the todo list is pre-arranged for you
```

With `--autosquash` Git moves every `fixup!`/`squash!` commit right after its target and sets the verb. You just save the list. Set `git config --global rebase.autoSquash true` to make it the default.

This is the workflow reviewers love: during review you push `fixup!` commits so they can see what changed; before merging you autosquash them away.

> The Git simulator in this course has no editor: `git rebase -i` applies the todo list as Git generated it, which together with `--autosquash` covers the fixup workflow. For reordering or dropping, use real Git.

## Same rules as any rebase

Interactive rebase creates new commits, so the golden rule applies: tidy your own unpublished (or private) branch only. After rewriting a branch you already pushed, update it with `git push --force-with-lease`.

## Splitting a commit

```text
edit 4a5b6c7 Add password reset and email templates
```

When Git stops:

```bash
git reset HEAD~1                     # undo the commit, keep changes in the working tree
git add reset.html && git commit -m "Add password reset"
git add templates/ && git commit -m "Add email templates"
git rebase --continue
```
