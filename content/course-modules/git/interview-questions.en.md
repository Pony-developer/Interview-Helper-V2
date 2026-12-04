Short, accurate answers to the Git questions interviewers ask most, from junior to senior.

**What is the difference between Git and GitHub/Azure DevOps?**
Git is the distributed version control tool on your machine. GitHub, GitLab, Bitbucket and Azure DevOps host Git repositories and add pull requests, permissions, CI/CD and issue tracking.

**What is a commit? A branch? HEAD?**
A commit is an immutable snapshot of the project (a tree) plus metadata and parent pointer(s), named by a hash of its content. A branch is a movable pointer to a commit. HEAD points to the current branch (or directly to a commit in detached HEAD).

**What is the staging area for?**
It is the draft of the next commit, so you can commit exactly the changes that belong together instead of everything you touched.

**`git fetch` vs `git pull`?**
`fetch` downloads commits and updates remote-tracking branches (`origin/main`) without touching your work. `pull` = `fetch` + merge (or rebase) of the upstream into the current branch.

**Merge vs rebase?**
Merge combines histories and keeps them as they happened (a merge commit when branches diverged). Rebase replays your commits on top of another base: linear history, new commit ids. Never rebase commits others already have; rebase your private branch, merge into shared ones.

**Fast-forward merge?**
When the target branch has no commits of its own since the branch point, Git simply moves its pointer forward; no merge commit. `--no-ff` forces one; `--ff-only` refuses anything else.

**How do you resolve a merge conflict?**
Open the files with conflict markers, edit them to the correct result, remove the markers, `git add` them, then `git commit` (or `--continue` for rebase/cherry-pick). `--abort` returns to the state before.

**`git reset` vs `git revert`?**
Reset moves the branch pointer back (soft: keep changes staged, mixed: unstaged, hard: discard them): for local history. Revert creates a new commit that undoes an earlier one: safe on shared branches.

**`HEAD~1` vs `HEAD^2`?**
`~n` goes n generations back along first parents. `^n` selects the n-th parent of a commit; `HEAD^2` is the second parent of a merge commit.

**You committed to the wrong branch. Fix it.**
If not pushed: `git switch correct && git cherry-pick <sha>`, then on the wrong branch `git reset --hard HEAD~1`. Or create a branch at the commit and reset the wrong branch back.

**You lost commits after a reset/rebase. Now what?**
`git reflog`, find the commit, `git reset --hard <sha>` or `git branch rescue <sha>`.

**What is detached HEAD?**
HEAD points at a commit instead of a branch (checking out a tag or sha). Commits made there belong to no branch; create one with `git switch -c` to keep them.

**`git stash`?**
Saves uncommitted changes and cleans the working tree; `pop`/`apply` restore them later. `-u` includes untracked files.

**What does `git cherry-pick` do and when would you use it?**
Applies the change of one commit as a new commit on the current branch: backporting a fix to a release branch, rescuing a commit from the wrong branch.

**How do you squash commits?**
`git rebase -i` with `squash`/`fixup`, `git reset --soft HEAD~n` and commit again, or a squash merge (`git merge --squash` / PR option).

**Annotated vs lightweight tags?**
Annotated tags are objects with tagger, date, message and optional signature, used for releases. Lightweight tags are just names for a commit.

**What is `.gitignore` and why doesn't it ignore an already committed file?**
It lists patterns of untracked files Git should ignore. Tracked files stay tracked; use `git rm --cached`.

**`--force` vs `--force-with-lease`?**
Both overwrite the remote branch. `--force-with-lease` refuses if the remote moved since your last fetch, so you don't erase a teammate's commits.

**Describe Git Flow.**
`main` (releases, tagged) and `develop` (integration). `feature/*` from and into develop; `release/*` from develop into main and develop, tagged; `hotfix/*` from main into main and develop (or the open release). Suits versioned, scheduled releases.

**Git Flow vs GitHub flow vs trunk-based?**
Git Flow: explicit releases and hotfixes, more ceremony. GitHub flow: one main branch, short feature branches, PRs, deploy main. Trunk-based: integrate into main at least daily with feature flags. Choose by release model.

**How do you find which commit introduced a bug?**
`git bisect start`, mark a bad and a good commit, test each step; or `git log -S`, `git blame` for a specific line.

**What would you never commit?**
Secrets, build output, dependencies, large binaries (use Git LFS), personal IDE settings.

**How do you keep Dynamics 365 customisations in Git?**
Export and unpack solutions (`pac solution unpack`) into the repository, keep plug-ins and web resources as source, build managed solutions in pipelines from Git, never customise downstream environments by hand, align `Solution.xml` versions with release tags.
