A conflict happens when both branches changed **the same lines** (or one changed a file the other deleted) and Git can't know which version is right. It is not an error; it is Git asking you to decide.

## What you see

```text
$ git merge feature/discount
Auto-merging prices.txt
CONFLICT (content): Merge conflict in prices.txt
Automatic merge failed; fix conflicts and then commit the result.
```

The merge stops halfway. Files without conflicts are already merged and staged. `git status` lists the rest:

```text
You have unmerged paths.
  (fix conflicts and run "git commit")
  (use "git merge --abort" to abort the merge)

Unmerged paths:
	both modified:   prices.txt
```

## Conflict markers

```text
apple 10
<<<<<<< HEAD
bread 27
=======
bread 20
>>>>>>> feature/discount
milk 30
cheese 50
```

- Between `<<<<<<< HEAD` and `=======`: **ours**, the branch you're merging into.
- Between `=======` and `>>>>>>> feature/discount`: **theirs**, the branch being merged.
- Everything outside the markers merged cleanly (`cheese 50` came from the feature without trouble).

## Resolving

1. Edit the file to the correct final content: one side, the other, or a combination. Remove all three marker lines.
2. `git add prices.txt` marks it resolved.
3. When every file is resolved, `git commit` (or `git merge --continue`) creates the merge commit with the prepared message.

```bash
git add prices.txt
git commit --no-edit
```

Taking one side for a whole file:

```bash
git checkout --ours prices.txt     # keep our version
git checkout --theirs prices.txt   # take their version
git add prices.txt
```

## Backing out

```bash
git merge --abort      # back to the state before the merge
```

Safe at any time before you commit the merge.

## Tools

VS Code, Visual Studio and Rider show conflicts with "Accept current / incoming / both" buttons. `git mergetool` opens a configured three-way tool. Whatever the tool, the steps are the same: decide, save, `git add`, commit.

To see the common ancestor's version too, set `git config --global merge.conflictStyle zdiff3`: markers then include a `|||||||` section with the base, which makes the intent of both sides much clearer.

## Avoiding painful conflicts

- Merge (or rebase onto) the target branch often; small divergences give small conflicts.
- Keep branches short-lived.
- Don't mix reformatting with logic changes; agree on a formatter.
- In Dynamics 365 repositories, conflicts in unpacked solution XML (`Customizations.xml`, forms) are common: split work across components, keep solution exports consistent, and merge frequently.

## Conflicts beyond merge

The same markers and steps appear in `git rebase`, `git cherry-pick`, `git revert` and `git stash pop`. Only the finishing command differs (`--continue` for the first three, nothing for stash).
