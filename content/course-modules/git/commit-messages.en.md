A commit message is written once and read many times: in `git log`, in blame, in a pull request, during an incident at 2 a.m. Write it for that reader.

## The shape

```text
Fix rounding of order totals in the cart          ← subject: ≤ ~50–72 chars, imperative

Totals were rounded per line, so three items at    ← blank line, then the body:
9.995 showed 30.00 instead of 29.99. Round once     why, not how; wrap at ~72
on the sum instead.

Fixes #482                                          ← references
```

- **Imperative mood**: "Add", "Fix", "Remove", as if completing *"If applied, this commit will…"*. Git itself writes "Merge branch…" and "Revert…".
- **Subject alone must make sense** in `git log --oneline`.
- **Body explains why**: the diff already shows how.

## Atomic commits

One commit = one logical change that builds and passes tests on its own.

| Too big | Better |
|---|---|
| `Cart, login fixes, formatting` | `Add cart total` · `Fix login redirect` · `Format checkout.js` |

Atomic commits can be reverted, cherry-picked and reviewed individually, and `git bisect` points at a small change instead of a 2 000-line one.

## Conventional Commits

Many teams use a machine-readable prefix:

```text
feat(cart): add discount codes
fix(api): handle empty account name
docs: describe the release process
refactor!: drop the v1 plug-in base class     ← ! = breaking change
```

Tools turn these into changelogs and choose the next semantic version (`fix` → patch, `feat` → minor, `!` → major).

## Linking work items

Azure DevOps links a commit to a work item with `#1234` (or `AB#1234` from GitHub); GitHub closes issues with `Fixes #12` once the commit reaches the default branch. In Dynamics 365 projects that is how a solution change is traced back to the user story.

## Things to avoid

- `wip`, `fix`, `changes`, `asdf`: meaningless later.
- Mixing formatting with logic: the real change disappears in the noise.
- Committing generated files, secrets or huge binaries.
- Writing "I", "we", or the story of your afternoon; describe the change.

You will clean up `wip` commits before sharing them with `--amend`, interactive rebase or a squash merge, all covered later in the course.
