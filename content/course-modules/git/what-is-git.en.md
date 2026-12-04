Every project changes: a feature is added, a bug is fixed, an idea turns out wrong and is undone. **Version control** records those changes so you can see who changed what and why, go back to any earlier state, and let several people work on the same code without overwriting each other.

## Before version control

Without a tool, people copy folders: `shop-final`, `shop-final-2`, `shop-final-REALLY`. It works for a day. Then nobody knows which copy is current, which change broke the checkout, or how to combine two colleagues' edits of the same file.

## Centralised vs distributed

The first popular systems (CVS, Subversion, Team Foundation Version Control) were **centralised**: one server holds the history, and developers check files out from it. No server, no history, no commits.

Git is **distributed**. Every clone is a complete repository with the full history:

```text
            server (GitHub, Azure DevOps, GitLab…)
             ▲    │                 ▲    │
       push  │    │ fetch     push  │    │ fetch
             │    ▼                 │    ▼
   your laptop: full history   colleague: full history
```

You commit, branch, merge, read history and undo mistakes **locally**, offline and instantly. The server is just another copy everyone agrees to share through.

## Snapshots, not diffs

Many tools store a file's first version and then a list of changes. Git stores a **snapshot of the whole project** at every commit. Files that didn't change are not copied again: the snapshot simply points at the same stored content. This makes switching versions and branching cheap, which is why Git users create branches all the time.

## What Git gives a team

- **History with intent**: every commit has an author, a time and a message that says why.
- **Branches**: isolated lines of work (a feature, a fix, an experiment) that are merged when ready.
- **Safety**: content is addressed by a hash of itself, so silent corruption or tampering is detected; almost every mistake can be undone.
- **Collaboration**: pull requests, code review and CI are all built on top of Git branches.

## Git is not GitHub

**Git** is the program on your machine. **GitHub, GitLab, Bitbucket and Azure DevOps** are services that host Git repositories and add pull requests, issues, pipelines and permissions. Dynamics 365 teams most often use Azure DevOps Repos or GitHub; the Git you learn here works the same in all of them.

## What this course covers

You'll go from the first commit to branches, merges and conflicts, rebase, undoing mistakes, remotes and team workflows, and then **Git Flow**, the branching model with `develop`, `feature/*`, `release/*` and `hotfix/*` branches that many teams (including Dynamics 365 teams shipping versioned solutions) use. Every module has practice in a Git simulator right in your browser.
