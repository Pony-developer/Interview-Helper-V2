Every commit has an id: a 40-character hash such as `3f2a9c1e5b7d…`. You rarely type it in full: any **unique prefix** of 4+ characters works (`git show 3f2a9c1`). Most of the time you don't need ids at all, because you have **references**.

## References (refs)

A ref is a name that points at a commit:

- **Branches** (`main`, `feature/cart`) live in `.git/refs/heads/` and move forward with every commit.
- **Tags** (`v1.2.0`) live in `.git/refs/tags/` and stay put.
- **Remote-tracking branches** (`origin/main`) record where the server's branches were at the last fetch.
- **HEAD** is "where you are": normally it points at a branch (`HEAD -> main`), which points at a commit.

```text
HEAD ──► main ──► C3 ──► C2 ──► C1
                  ▲
           tag: v1.0
```

## Relative references: ~ and ^

```text
HEAD~1  (= HEAD~ = HEAD^)   the parent
HEAD~2                      the grandparent (follows first parents)
HEAD^2                      the SECOND parent (only merge commits have one)
main~3                      three commits before main
```

For a merge commit `M` with parents `A` (the branch you were on) and `B` (the branch merged in):

```text
      A ◄── M          M^1 = M^ = A      (first parent)
B ◄───────┘            M^2 = B            (second parent)
                       M~2 = A's parent   (first-parent line)
```

`~n` walks back n generations along first parents; `^n` picks the n-th parent of one commit. They combine: `HEAD~2^2`.

Other handy names: `@` (same as HEAD), `ORIG_HEAD` (where HEAD was before a reset, merge or rebase), `HEAD@{2}` (where HEAD was two moves ago, from the reflog), `main@{upstream}` (the branch's remote).

## git show

```bash
git show                     # the last commit and its patch
git show HEAD~2              # another commit
git show v1.0                # a tag (an annotated tag shows its message first)
git show main:config.json    # a FILE as it is in a commit, without checking it out
git show HEAD~3:src/app.js > old-app.js
```

The `<commit>:<path>` form is the quickest way to peek at an old version.

## Bringing back an old version of a file

```bash
git restore --source=HEAD~2 prices.txt     # working tree only
git restore --source=v1.0 --staged --worktree prices.txt   # index and working tree
git checkout HEAD~2 -- prices.txt          # older syntax, also stages it
```

None of these move HEAD or change history: they change the file, and you commit the result like any other edit.

## rev-parse

`git rev-parse` translates any name into a full id; scripts use it all the time:

```bash
git rev-parse HEAD~1
git rev-parse --abbrev-ref HEAD   # the current branch name
```
