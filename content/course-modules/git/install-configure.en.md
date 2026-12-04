## Installing Git

- **Windows**: install *Git for Windows* (git-scm.com). It brings Git, Git Bash (a Unix-like terminal) and Git Credential Manager, which signs you in to GitHub and Azure DevOps. Visual Studio and VS Code use the same Git.
- **macOS**: `xcode-select --install` or `brew install git`.
- **Linux**: your package manager, e.g. `sudo apt install git`.

Check it works:

```bash
git --version
```

## Who you are

Every commit records an author. Set your name and e-mail once per machine:

```bash
git config --global user.name "Olena Koval"
git config --global user.email "olena@contoso.com"
```

Use the e-mail your Git host knows, so commits link to your account. A wrong identity is easy to set and annoying to fix in history later.

## Three levels of configuration

| Level | Flag | Stored in | Applies to |
|---|---|---|---|
| system | `--system` | Git's install folder | every user on the machine |
| global | `--global` | `~/.gitconfig` | all your repositories |
| local | `--local` (default) | `.git/config` | one repository |

The most specific level wins. A work repository can override the e-mail:

```bash
git config user.email "olena@contoso-partner.com"   # only in this repo
git config --list --show-origin                       # see what is set where
```

## Settings worth setting

```bash
git config --global init.defaultBranch main     # new repos start on main
git config --global core.editor "code --wait"   # VS Code as the editor
git config --global pull.rebase true            # pull rebases instead of merging (module "Remotes")
git config --global fetch.prune true            # forget deleted remote branches
```

### Line endings on Windows

Windows uses CRLF line endings, Linux and macOS use LF. To avoid every line showing as changed:

```bash
git config --global core.autocrlf true    # Windows: CRLF in files, LF in the repository
git config --global core.autocrlf input   # macOS/Linux: never write CRLF into the repository
```

Even better, commit a `.gitattributes` file so the rule travels with the repository: `* text=auto`.

## Aliases

Shortcuts for long commands:

```bash
git config --global alias.st "status -sb"
git config --global alias.lg "log --oneline --graph --all --decorate"
git lg
```

## Getting help

```bash
git help commit        # the full manual page
git commit -h          # a short summary of options
```

## GUI tools

Visual Studio, VS Code, Rider, GitHub Desktop, Fork and SourceTree all run the same Git underneath. Learn the command line first: it is what every tool does for you, it is what you'll use on build servers, and it is what interviewers ask about.
