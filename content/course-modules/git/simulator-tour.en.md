Real Git needs installing; the practices in this course don't. They run on a **Git simulator** in your browser that behaves like Git for everything the course teaches: commits, the index, branches, merges with real conflicts, rebase, cherry-pick, reset, reflog, stash, tags, remotes and the `git flow` tool.

## A practice, step by step

1. **Read the task.** It describes the goal: which branches, commits (with exact messages), files and tags the repository must end up with.
2. **Look at the starting repository.** Many tasks begin with history already in place. "Starting repository" shows the commands that built it.
3. **Type commands in the terminal**, one at a time, like in Git Bash. The right panel shows the **history graph** and the **files** with their state (committed, staged, modified, untracked, conflict).
4. Made a mess? **Start over** rebuilds the starting repository. **Script** mode shows every command you typed: fix a typo in the middle and replay all of them.
5. **Check my repository** compares your repository with the goal.

## What is checked

The check compares the *state*, not the commands you used, so any correct way passes:

- the current branch, every branch and tag (and their upstreams and annotations);
- every commit reachable from a branch or tag: its **message**, its parents and which files it added (`+`), changed (`~`) or removed (`-`);
- remotes, when the task has them;
- the working tree status and the exact contents of the files in the current commit.

Commit ids don't matter: they depend on time. Messages do: `"Add login"` and `"add login"` are different commits for the check. If a check fails, expand **What was checked** to see your repository the way the checker sees it.

## Files without an editor

There is no text editor in the simulator, so you create and change files with shell commands:

```bash
echo "# Shop" > README.md        # write a file (replaces its contents)
echo "milk 30" >> prices.txt     # append a line
printf "a\nb\n" > list.txt       # several lines at once
cat prices.txt                   # show a file
sed -i 's/old/new/' file.txt     # replace text in a file
ls   rm file   mv old new   touch file
```

Commit messages always go on the command line: `git commit -m "Message"`.

## A teammate on demand

Collaboration practices need someone else pushing to the server. The simulator has a helper for that, which you'll see in some starting repositories:

```bash
teammate commit main "Add changelog" CHANGELOG.md="## 1.0"
```

It creates a commit on the remote's `main`, exactly as if a colleague had pushed it. You find out about it the way you would in real life: with `git fetch`, a rejected `git push` or `git pull`.

## The playground

The **Git playground** (link under every practice and in the site footer) is the same terminal without a task: start from an empty folder, a project with history, a ready-made merge conflict, a team repository or a Git Flow project, and try anything. Type `help` to see every command the simulator knows.
