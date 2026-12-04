You committed and immediately noticed a typo in the message, or a file you forgot to add. `--amend` replaces the last commit with a corrected one.

```bash
git commit --amend -m "Add contact page"        # new message
git add contact.css
git commit --amend --no-edit                    # add a forgotten file, keep the message
git commit --amend                              # edit the message in the editor
git commit --amend --author="Olena Koval <olena@contoso.com>"   # fix the author
```

## What really happens

Commits are immutable, so Git doesn't edit the commit. It creates a **new** commit with the current index and the same parent, and moves the branch to it:

```text
before:  A ◄── B          ◄── main
after:   A ◄── B'         ◄── main
          ▲
          └── B   (no longer on any branch; still in the reflog)
```

`B'` has a different id from `B`. The old commit isn't deleted immediately: `git reflog` shows it, and `git reset --hard HEAD@{1}` brings it back if you amended by mistake.

## The rule: amend only what you haven't pushed

If `B` is already on the server and a teammate has it, your `B'` is a different history. `git push` will be rejected:

```text
 ! [rejected]        main -> main (non-fast-forward)
```

Forcing it (`--force-with-lease`) replaces `B` on the server; everyone who pulled `B` now has a diverged branch. On your **own** feature branch that nobody else uses, that is fine and common: amend, then `git push --force-with-lease`. On a shared branch, add a new commit instead.

## Amend vs a new commit

- Typo in the last message, forgotten file, a tiny fix to what you just committed, not pushed → **amend**.
- Anything already shared, or a change that deserves its own explanation → **new commit**.
- A fix to an **older** commit on your branch → `git commit --fixup <commit>` and interactive rebase (later in this module).

## Uncommit instead of amend

Sometimes you want to rework the last commit more freely:

```bash
git reset --soft HEAD~1     # the commit is gone, its changes are staged again
# … edit, stage, split …
git commit -m "Better commit"
```

Module "Undoing things" covers `reset` in depth.
