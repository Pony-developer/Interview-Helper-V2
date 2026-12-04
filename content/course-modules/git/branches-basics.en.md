A branch sounds heavy ("a copy of the project"), but in Git it is the lightest thing there is: **a named pointer to a commit**. Creating one writes a 41-byte file. That is why Git workflows create a branch for every feature, fix and experiment.

## Creating and switching

```bash
git branch feature/search        # create a branch at the current commit (don't switch)
git switch feature/search        # move HEAD to it
git switch -c feature/search     # both at once (most common)
git switch -c hotfix/login main  # create from another starting point
```

Older tutorials use `git checkout` for this (`git checkout -b feature/search`). It still works; `git switch` (and `git restore` for files) were added in Git 2.23 because `checkout` did too many unrelated things.

## How a branch moves

```text
before:  C1 ◄── C2   ◄── main, feature/search ◄── HEAD
                                (HEAD -> feature/search)

git commit on feature/search:

         C1 ◄── C2   ◄── main
                 ▲
                 └── C3   ◄── feature/search ◄── HEAD
```

When you commit, **the branch HEAD points to** moves to the new commit. Other branches stay where they were. That is the whole mechanism.

## HEAD

`HEAD` answers "what am I on?". Normally it points at a branch name, and `git log` shows `HEAD -> feature/search`. Switching branches does three things:

1. points `HEAD` at the other branch;
2. replaces the files in the working tree with that branch's snapshot;
3. updates the index to match.

Uncommitted changes come along if they don't collide with the target (next lecture).

## Seeing branches

```bash
git branch                 # local branches, * marks the current one
git branch -v              # with the last commit of each
git branch -a              # also remote-tracking branches (origin/…)
git log --oneline --graph --all
```

## Naming

Branch names are paths, and teams use prefixes so tools can group them:

```text
feature/cart-discounts     bugfix/login-redirect     hotfix/1.4.1
release/2.3.0              chore/update-sdk           users/olena/spike
```

Azure DevOps and GitHub show `feature/…` as folders; Git Flow relies on these prefixes (module "Git Flow"). Avoid spaces and `~ ^ : ? * [ \`, and keep them short and descriptive. Many teams include the work item id: `feature/4821-credit-limit`.

## The default branch

`git init` creates `main` (or `master` on older setups; set `init.defaultBranch`). Nothing is special about it to Git; your team's rules make it special: protected, deployable, merged into only through pull requests.
