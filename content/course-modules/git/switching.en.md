## Switching with uncommitted changes

Git carries your uncommitted changes to the other branch **when that is safe**: when the files you changed are the same on both branches. If the other branch has a different version of a file you modified, Git refuses rather than lose your work:

```text
error: Your local changes to the following files would be overwritten by checkout:
	prices.txt
Please commit your changes or stash them before you switch branches.
Aborting
```

Your options: commit the work, `git stash` it (module "Stash"), or discard it with `git restore`. Never "fix" this with `git switch -f` unless you really want to throw the changes away.

Untracked files are carried along too, unless the target branch has a tracked file with the same name; then Git refuses with "untracked working tree files would be overwritten".

## Going back and forth

```bash
git switch -              # the previous branch (like cd -)
git switch main
```

## Detached HEAD

You can check out a commit instead of a branch:

```bash
git switch --detach 3f2a9c1     # or: git checkout 3f2a9c1 / git checkout v1.0
```

```text
HEAD is now at 3f2a9c1 Version 1
```

Now `HEAD` points **directly at a commit**, not at a branch. This is "detached HEAD". It is perfect for looking around, building an old version or running tests at a tag.

You can even commit. But no branch moves with those commits:

```text
          C1 ◄── C2   ◄── main
           ▲
           └── X1 ◄── X2   ◄── HEAD   (no branch!)
```

Switch away and nothing points at `X1`/`X2` any more. Git warns you:

```text
Warning: you are leaving 2 commits behind, not connected to
any of your branches:

  9e8d7c6 Spike on version 1
  ...
If you want to keep them by creating a new branch, this may be a good time
to do so with:

 git branch <new-branch-name> 9e8d7c6
```

## Keeping commits made in detached HEAD

Before leaving: give them a branch.

```bash
git switch -c spike         # a new branch right here, HEAD attaches to it
```

Already left? The commits still exist; find them in the reflog (module "Undoing things") and create the branch there:

```bash
git reflog
git branch spike 9e8d7c6
```

Unreferenced commits are deleted only by garbage collection, by default after weeks, so you almost always have time.

## Where detached HEAD appears on its own

- During `git rebase` and `git bisect`: Git detaches HEAD while it works.
- In CI pipelines, which usually check out a specific commit.
- After `git checkout <tag>` to build an old release.
