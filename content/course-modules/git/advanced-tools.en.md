Tools you won't use every day, but will be glad to know when you need them (and that come up in senior interviews).

## git bisect: find the commit that broke it

Binary search through history. With 1 000 commits between "worked" and "broken", about 10 tests find the culprit.

```bash
git bisect start
git bisect bad                 # current commit is broken
git bisect good v1.3.0         # this tag was fine
# Git checks out a commit in the middle: test it, then
git bisect good                # or: git bisect bad
# … repeat until: "9d8e7f6 is the first bad commit"
git bisect reset               # back to where you started
git bisect run dotnet test     # automate: exit code 0 = good, non-zero = bad
```

Atomic commits make the answer precise.

## git blame: who changed this line

```bash
git blame src/Plugins/AccountPlugin.cs
git blame -L 40,60 AccountPlugin.cs      # only some lines
git blame -w -C AccountPlugin.cs         # ignore whitespace, follow moved code
```

Use it to find the commit and its message (the *why*), not to blame people. IDEs show it inline ("GitLens", "Annotate").

## git log -S / -G: when was this added?

```bash
git log -S "ValidateCreditLimit" --oneline     # commits that added or removed the string
git log -G "credit.?limit" -p                   # regex on changed lines
```

## git worktree: two branches checked out at once

```bash
git worktree add ../shop-hotfix main     # a second folder on main, same repository
# work there, commit, push
git worktree remove ../shop-hotfix
```

No stashing, no rebuilding the IDE's state: perfect for a hotfix while a feature build runs.

## Hooks

Scripts in `.git/hooks/` that Git runs at certain moments: `pre-commit` (lint, format, block secrets), `commit-msg` (enforce message format), `pre-push` (run tests). They're local and not versioned; teams share them with tools such as Husky (Node), pre-commit (Python) or a `core.hooksPath` folder in the repository. Server-side checks (branch policies, CI) are what really enforce rules.

## Submodules and subtrees

A **submodule** embeds another repository at a fixed commit:

```bash
git submodule add https://github.com/contoso/shared-plugins libs/shared
git clone --recurse-submodules <url>
git submodule update --init --recursive
```

Precise but easy to get wrong (detached HEADs, forgotten updates). **Subtree** merges the other project's files into yours, simpler for consumers. Many teams prefer packages (NuGet, npm) to both.

## Git LFS

Large binary files (designs, videos, big test data) bloat every clone forever. **Git LFS** stores them on a separate server and keeps small pointers in Git:

```bash
git lfs install
git lfs track "*.psd"
git add .gitattributes
```

## Signing commits and tags

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git commit -S -m "Signed commit"
git tag -s v2.0.0 -m "Signed release"
```

Hosts show a "Verified" badge; branch rules can require signed commits.

## Big repositories

- `git clone --depth 1` (shallow) for CI that only needs the latest snapshot.
- `git clone --filter=blob:none` (partial clone) downloads file contents on demand.
- `git sparse-checkout set src/Plugins` checks out only part of a monorepo.
- `git maintenance start` keeps a large repository fast in the background.

## Rewriting history at scale

To remove a leaked secret or a huge file from **all** history, use `git filter-repo` (the modern replacement for `filter-branch`) or BFG. Everyone must re-clone afterwards, so coordinate, and remember: rotate the secret first; rewriting doesn't un-leak it.
