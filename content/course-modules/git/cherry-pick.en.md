`git cherry-pick` copies the **change** introduced by an existing commit and applies it as a new commit on the current branch.

```bash
git switch release/1.0
git cherry-pick 9d8e7f6
```

```text
before:  A ◄── B ◄── C ◄── D   ◄── main       (C = "Fix rounding")
         ▲
         └── R   ◄── release/1.0

after:   A ◄── B ◄── C ◄── D   ◄── main
         ▲
         └── R ◄── C'   ◄── release/1.0      (C' = same change, new id)
```

## When to use it

- **Backporting**: a fix landed on `main`/`develop` and must also go into a release or support branch.
- **Rescuing** a commit made on the wrong branch (cherry-pick it to the right one, then remove it from the wrong one).
- Taking one useful commit out of an abandoned branch.

It is a scalpel, not a workflow: if you cherry-pick many commits between the same branches regularly, you probably want a merge.

## Options

```bash
git cherry-pick a1b2c3d e4f5a6b        # several commits, in order
git cherry-pick main~3..main           # a range (commits after main~3 up to main)
git cherry-pick -x a1b2c3d             # append "(cherry picked from commit a1b2c3d…)"
git cherry-pick -n a1b2c3d             # apply to the index/working tree, don't commit
git cherry-pick -m 1 <merge-commit>    # pick a merge, relative to its first parent
```

`-x` is a good habit for backports to public branches: the message records where the change came from.

## Conflicts

Same steps as merge and rebase:

```bash
# resolve the files
git add <files>
git cherry-pick --continue
git cherry-pick --skip      # skip this commit (when picking several)
git cherry-pick --abort     # undo the whole cherry-pick
```

## Things to know

- The copy has a different id. Later, merging the two branches is usually fine: Git sees the same change on both sides and doesn't conflict. Rebasing skips commits whose change is already upstream.
- Cherry-picking a commit that depends on earlier commits you didn't pick will conflict or break the build. Look at `git show <commit>` first.
- In Git Flow, hotfixes are merged, not cherry-picked; cherry-pick is the exception for "this one fix also needs to go into the old support/1.x line".
