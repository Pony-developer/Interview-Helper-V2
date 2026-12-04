Knowing how Git stores data turns many "magic" behaviours into common sense. The `.git/objects` database holds four kinds of objects, each named by the hash of its content.

## Blob: file content

A **blob** is the bytes of a file, nothing else: no name, no permissions, no date. Two files with identical content are one blob. Change one character and it is a different blob with a different hash.

## Tree: a folder

A **tree** lists names and points at blobs (files) and other trees (subfolders):

```text
tree 9c3…
  100644 blob a1b…  README.md
  100644 blob 7f2…  prices.txt
  040000 tree d4e…  src
```

## Commit: a snapshot plus metadata

A **commit** points at **one tree** (the whole project), its **parent commit(s)**, and records the author, committer, dates and message:

```text
commit 3f2a…
  tree      9c3…
  parent    0a1…
  author    Olena Koval <olena@contoso.com> 1764583440 +0200
  committer Olena Koval <olena@contoso.com> 1764583440 +0200

  Add prices
```

The first commit has no parent; a merge commit has two (or more).

## Tag object

An **annotated tag** is an object too: it points at a commit and stores the tagger, date and message (and optionally a signature). A lightweight tag is just a ref, no object.

## Content addressing

Every id is a hash (SHA-1, or SHA-256 in newer repositories) of the object's content. Consequences:

- **Integrity**: change anything in history and every hash after it changes. Git notices corruption.
- **Deduplication**: unchanged files across 1 000 commits are stored once.
- **History is immutable**: you can't edit a commit, only create a new one. "Rewriting history" (amend, rebase) builds new commits and moves refs to them; the old ones stay until garbage collection.
- **Cheap branches**: a branch is a 41-byte file with a commit id.

## The DAG

Commits pointing at their parents form a **directed acyclic graph**. Branches and tags are labels on it; `HEAD` says which label you're on. Merging adds a commit with two parents; rebasing copies commits onto a new base. Every command in this course is a move on that graph.

```text
C1 ◄── C2 ◄── C3 ◄────── M   ◄── main ◄── HEAD
         ▲             /
         └── F1 ◄── F2 ◄── feature
```

## Peeking yourself (real Git)

```bash
git cat-file -t 3f2a9c1      # type: commit
git cat-file -p 3f2a9c1      # the commit's content
git cat-file -p HEAD^{tree}  # the tree
git count-objects -vH        # how big the database is
```

Git compresses objects and packs them into packfiles with deltas, so the "snapshot" model is also small on disk.
