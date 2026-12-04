A **pull request** (GitHub, Bitbucket) or **merge request** (GitLab), called a *pull request* in Azure DevOps too, is a proposal: "merge branch X into branch Y". It isn't a Git feature; it's the hosting service's place for review, discussion and automated checks around a merge.

## The lifecycle

1. Push a branch: `git push -u origin feature/credit-limit`.
2. Open the PR (target `main` or `develop`), describe **what** and **why**, link the work item.
3. CI runs: build, unit tests, linters, for Dynamics 365 maybe a solution checker.
4. Reviewers comment; you push more commits to the same branch and the PR updates.
5. When approved and green, complete the PR with the team's merge strategy (merge commit, squash, rebase).
6. Delete the branch.

Draft PRs signal "not ready yet, early feedback welcome".

## Writing a reviewable PR

- **Small.** Under ~400 changed lines gets real review; 2 000 gets "LGTM".
- **One topic.** Refactoring and behaviour changes in separate PRs.
- **Clean history** or a squash strategy, so reviewers aren't reading "wip" commits.
- A description: context, approach, how to test, screenshots for UI, risks.
- Up to date with the target: `git fetch && git rebase origin/main` (then `push --force-with-lease`) or merge the target in, per team rules.

## Reviewing

- Understand the goal first, then the code.
- Ask questions instead of giving orders ("What happens if the account has no parent?").
- Distinguish blocking issues from nits.
- Check tests, naming, error handling, security (no secrets, no injection), and in Dynamics 365 code: plug-in depth/recursion, query efficiency, hard-coded GUIDs or environment URLs.

## Updating a PR after review

```bash
git commit -m "Handle accounts without a parent"   # address comments
git push                                           # the PR shows the new commits
```

If the team wants a tidy history: `git commit --fixup <sha>` during review, then `git rebase -i --autosquash origin/main` and `git push --force-with-lease` before merging.

## Branch policies / protection

Configure on the target branch:

- require a pull request (no direct pushes);
- minimum number of approvals, code owners for sensitive folders;
- required status checks (build, tests);
- linked work items, resolved comments;
- allowed merge strategies; no force push; no deletion.

These rules turn "please don't push to main" into something Git hosting enforces.

## Merge conflicts in a PR

The service shows "This branch has conflicts". Resolve them locally: update your branch from the target (rebase or merge), resolve, push. The PR becomes mergeable again.
