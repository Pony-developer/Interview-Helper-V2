## push

```bash
git push -u origin feature/faq   # first push of a branch: publish it and set its upstream
git push                         # later: push the current branch to its upstream
git push origin main             # explicit remote and branch
git push origin HEAD             # "the current branch, same name on the server"
```

`-u` (`--set-upstream`) records `origin/feature/faq` as the branch's **upstream**. From then on `git push`, `git pull` and `git status` know where the branch belongs. Without an upstream, a bare `git push` fails with a hint:

```text
fatal: The current branch feature/faq has no upstream branch.
To push the current branch and set the remote as upstream, use

    git push --set-upstream origin feature/faq
```

(`git config --global push.autoSetupRemote true` makes the first `git push` do this for you.)

## Rejected pushes

A push only succeeds if it **fast-forwards** the server's branch. If someone pushed in the meantime:

```text
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'https://git.example.com/team/docs.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. … use 'git pull' before pushing again.
```

Git refuses to throw away your colleague's commit. Integrate it first, then push again. **Don't** reach for `--force`.

## pull = fetch + integrate

```bash
git pull               # fetch, then merge or rebase the upstream into your branch
git pull --rebase      # replay your local commits on top of the server's (linear history)
git pull --no-rebase   # merge (creates a merge commit if both sides have commits)
git pull --ff-only     # only fast-forward; fail if you have local commits
```

```text
merge:   A ◄── B ◄── L ◄── M        rebase:   A ◄── B ◄── T ◄── L'
               ▲        /                                 (T = teammate's commit)
               └── T ◄─┘
```

For updating your own branch with the server's version of **the same** branch, `pull --rebase` is usually best: no meaningless "Merge branch 'main' of …" commits. Since Git 2.33, when both sides have new commits and you haven't chosen, Git stops and asks:

```text
hint: You have divergent branches and need to specify how to reconcile them.
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
fatal: Need to specify how to reconcile divergent branches.
```

Set it once: `git config --global pull.rebase true`.

Conflicts during `pull` are resolved exactly like merge or rebase conflicts (`git add`, then `git commit` or `git rebase --continue`).

## The daily loop

```bash
git switch main && git pull           # start from the latest main
git switch -c feature/x               # work…
git fetch && git rebase origin/main   # stay current while you work
git push -u origin feature/x          # publish, open a pull request
```

## Ahead and behind

`git status` and `git branch -vv` compare your branch with its upstream **as of your last fetch**:

```text
Your branch is ahead of 'origin/main' by 2 commits.         → push
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.   → pull
Your branch and 'origin/main' have diverged, and have 1 and 2 different commits each.  → pull (rebase/merge), then push
```

Run `git fetch` first if you want the truth about the server right now.
