/**
 * Git porcelain commands for the simulator. Each command takes the repository and its arguments,
 * mutates the repository and returns what Git would print; failures throw GitError.
 * Output follows real Git closely (messages, hints, formats), minus dates and editors.
 */
import { lineStats, unifiedDiff } from "./diff";
import { gitFlow } from "./flow";
import { asciiGraph } from "./graph";
import {
  fail,
  firstLine,
  GitError,
  hashHex,
  matchesPath,
  normPath,
  sameFiles,
  short,
  type Commit,
  type Files,
  type Head,
  type RemoteRepo,
  type Repo,
} from "./repo";

// ---------------------------------------------------------------------------
// Argument parsing
// ---------------------------------------------------------------------------

type Args = {
  rest: string[];
  /** Arguments after "--" (null when there was no "--"). */
  paths: string[] | null;
  has: (flag: string) => boolean;
  get: (flag: string) => string | undefined;
  all: (flag: string) => string[];
};

/**
 * Parses flags. `spec` maps each canonical flag to whether it takes a value; `aliases` maps other
 * spellings to the canonical one. Short flags can be combined (`-am "msg"`), long ones may use `=`.
 */
function parseArgs(cmd: string, args: string[], spec: Record<string, boolean>, aliases: Record<string, string> = {}): Args {
  const flags = new Map<string, string[]>();
  const rest: string[] = [];
  let paths: string[] | null = null;
  const canon = (f: string) => aliases[f] ?? f;
  const set = (f: string, v: string) => flags.set(f, [...(flags.get(f) ?? []), v]);
  const need = (f: string, v: string | undefined) => (v === undefined ? fail(`error: option '${f.replace(/^-+/, "")}' requires a value`) : v);

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (paths) {
      paths.push(a);
      continue;
    }
    if (a === "--") {
      paths = [];
      continue;
    }
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      const name = canon(eq > 0 ? a.slice(0, eq) : a);
      if (!(name in spec)) fail(`error: unknown option '${a.slice(2)}'\nusage: git ${cmd} (see the lecture or type 'help')`);
      if (spec[name]) set(name, need(name, eq > 0 ? a.slice(eq + 1) : args[++i]));
      else set(name, "");
      continue;
    }
    if (a.length > 1 && a.startsWith("-") && !/^-\d+$/.test(a)) {
      if (canon(a) in spec) {
        const name = canon(a);
        if (spec[name]) set(name, need(name, args[++i]));
        else set(name, "");
        continue;
      }
      const chars = a.slice(1).split("");
      for (let k = 0; k < chars.length; k++) {
        const name = canon(`-${chars[k]}`);
        if (!(name in spec)) fail(`error: unknown switch '${chars[k]}'\nusage: git ${cmd} (see the lecture or type 'help')`);
        if (spec[name]) {
          const inline = chars.slice(k + 1).join("");
          set(name, need(name, inline || args[++i]));
          break;
        }
        set(name, "");
      }
      continue;
    }
    rest.push(a);
  }
  return {
    rest,
    paths,
    has: (f) => flags.has(f),
    get: (f) => flags.get(f)?.at(-1),
    all: (f) => flags.get(f) ?? [],
  };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// ---------------------------------------------------------------------------
// .gitignore
// ---------------------------------------------------------------------------

function globRe(glob: string) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i];
    if (ch === "*" && glob[i + 1] === "*") {
      re += ".*";
      i++;
      if (glob[i + 1] === "/") i++;
    } else if (ch === "*") re += "[^/]*";
    else if (ch === "?") re += "[^/]";
    else re += ch.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}

/** Is `path` ignored by the .gitignore at the root of the working tree? */
export function isIgnored(repo: Repo, path: string): boolean {
  const text = repo.work[".gitignore"];
  if (!text) return false;
  const segments = path.split("/");
  let ignored = false;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const neg = line.startsWith("!");
    let pat = neg ? line.slice(1) : line;
    const dirOnly = pat.endsWith("/");
    if (dirOnly) pat = pat.slice(0, -1);
    const anchored = pat.includes("/");
    pat = pat.replace(/^\//, "");
    const re = globRe(pat);
    // A rule matching a directory ignores everything inside it.
    const last = dirOnly ? segments.length - 1 : segments.length;
    let hit = false;
    for (let k = 1; k <= last && !hit; k++) {
      hit = anchored ? re.test(segments.slice(0, k).join("/")) : re.test(segments[k - 1]);
    }
    if (hit) ignored = !neg;
  }
  return ignored;
}

const visibleUntracked = (repo: Repo) => repo.untracked().filter((p) => !isIgnored(repo, p));

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

function treeOf(repo: Repo, id: string | null): Files {
  return id ? repo.commit(id).tree : {};
}

/** " file.txt | 3 ++-" lines followed by the summary, as merge and pull print them. */
function fileStat(repo: Repo, before: Files, after: Files) {
  const rows: [string, number, number][] = [];
  for (const p of [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()) {
    if (before[p] === after[p]) continue;
    const s = lineStats(before[p], after[p]);
    rows.push([p, s.added, s.removed]);
  }
  if (!rows.length) return "";
  const width = Math.max(...rows.map((r) => r[0].length));
  const digits = Math.max(...rows.map((r) => String(r[1] + r[2]).length));
  const lines = rows.map(([p, a, r]) => ` ${p.padEnd(width)} | ${String(a + r).padStart(digits)} ${"+".repeat(Math.min(a, 30))}${"-".repeat(Math.min(r, 30))}`.trimEnd());
  return [...lines, repo.stat(before, after)].join("\n");
}

function dateOf(seq: number) {
  const d = new Date(Date.UTC(2026, 11, 1, 9, 0, 0) + seq * 60_000);
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()];
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()];
  const time = [d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
  return `${day} ${mon} ${d.getUTCDate()} ${time} ${d.getUTCFullYear()} +0000`;
}

/** Commits on `from` that no ref (branch, tag, remote-tracking branch) can reach any more. */
function orphaned(repo: Repo, from: string, ignoreHead = true) {
  const tips = [...repo.branches.values(), ...[...repo.tags.values()].map((t) => t.target), ...repo.tracking.values()];
  if (!ignoreHead) tips.push(repo.headId() ?? "");
  return repo.revList([from], tips.filter(Boolean));
}

function upstreamSummary(repo: Repo, branch: string): string {
  const up = repo.upstream.get(branch);
  if (!up) return "";
  const name = `${up.remote}/${up.branch}`;
  const remote = repo.tracking.get(name);
  const local = repo.branches.get(branch);
  if (!remote) return `Your branch is based on '${name}', but the upstream is gone.\n  (use "git branch --unset-upstream" to fixup)`;
  if (!local) return "";
  const ahead = repo.revList([local], [remote]).length;
  const behind = repo.revList([remote], [local]).length;
  if (!ahead && !behind) return `Your branch is up to date with '${name}'.`;
  if (ahead && !behind) return `Your branch is ahead of '${name}' by ${plural(ahead, "commit")}.\n  (use "git push" to publish your local commits)`;
  if (!ahead && behind)
    return `Your branch is behind '${name}' by ${plural(behind, "commit")}, and can be fast-forwarded.\n  (use "git pull" to update your local branch)`;
  return `Your branch and '${name}' have diverged,\nand have ${ahead} and ${behind} different commits each, respectively.\n  (use "git pull" if you want to integrate the remote branch with yours)`;
}

/** Ahead/behind counts for `git status -sb` and `git branch -vv`. */
function aheadBehind(repo: Repo, branch: string) {
  const up = repo.upstream.get(branch);
  if (!up) return null;
  const name = `${up.remote}/${up.branch}`;
  const remote = repo.tracking.get(name);
  const local = repo.branches.get(branch);
  if (!remote || !local) return { name, text: "gone" };
  const ahead = repo.revList([local], [remote]).length;
  const behind = repo.revList([remote], [local]).length;
  const parts = [ahead ? `ahead ${ahead}` : "", behind ? `behind ${behind}` : ""].filter(Boolean);
  return { name, text: parts.join(", ") };
}

const validRefName = (name: string) =>
  !!name &&
  !/[\s~^:?*[\\]/.test(name) &&
  !name.startsWith("-") &&
  !name.startsWith("/") &&
  !name.endsWith("/") &&
  !name.endsWith(".") &&
  !name.endsWith(".lock") &&
  !name.includes("..") &&
  !name.includes("//") &&
  !name.includes("@{") &&
  name !== "HEAD";

function assertNewBranch(repo: Repo, name: string, force = false) {
  if (!validRefName(name)) fail(`fatal: '${name}' is not a valid branch name`);
  if (repo.branches.has(name) && !force) fail(`fatal: a branch named '${name}' already exists`);
}

/** Merge message for merging `describe` into the current branch ("into main" is left out, like Git). */
function mergeMessage(repo: Repo, describe: string) {
  const branch = repo.currentBranch();
  return !branch || branch === "main" || branch === "master" ? `Merge ${describe}` : `Merge ${describe} into ${branch}`;
}

function headSubject(repo: Repo) {
  const id = repo.headId();
  return id ? `${short(id)} ${firstLine(repo.commit(id).message)}` : "";
}

// ---------------------------------------------------------------------------
// Setup, status and staging
// ---------------------------------------------------------------------------

function init(repo: Repo, args: string[]) {
  const a = parseArgs("init", args, { "-b": true, "-q": false }, { "--initial-branch": "-b", "--quiet": "-q" });
  if (a.rest.length && a.rest[0] !== ".") fail("fatal: the simulator works in a single folder: run 'git init' without a directory");
  if (repo.initialized) return "Reinitialized existing Git repository in /repo/.git/";
  repo.initialized = true;
  repo.head = { branch: a.get("-b") ?? repo.config.get("init.defaultBranch") ?? "main" };
  return a.has("-q") ? "" : "Initialized empty Git repository in /repo/.git/";
}

function config(repo: Repo, args: string[]) {
  const a = parseArgs("config", args, { "--global": false, "--local": false, "--list": false, "--unset": false, "--get": false }, { "-l": "--list" });
  if (a.has("--list"))
    return [...repo.config.entries()]
      .sort()
      .map(([k, v]) => `${k}=${v}`)
      .join("\n");
  const [key, ...value] = a.rest;
  if (!key) fail("error: key does not contain a section: use e.g. git config user.name \"Your Name\"");
  if (a.has("--unset")) {
    repo.config.delete(key);
    return "";
  }
  if (!value.length) return repo.config.get(key) ?? "";
  repo.config.set(key, value.join(" "));
  return "";
}

export function statusText(repo: Repo, opts: { short?: boolean; branch?: boolean } = {}) {
  const head = repo.headTree();
  const staged: [string, string][] = [];
  const unstaged: [string, string][] = [];
  const unmerged: [string, string][] = [];
  for (const p of [...new Set([...Object.keys(head), ...Object.keys(repo.index)])].sort()) {
    if (repo.conflicts.has(p)) continue;
    if (head[p] !== repo.index[p]) staged.push([p, head[p] === undefined ? "new file" : repo.index[p] === undefined ? "deleted" : "modified"]);
  }
  for (const p of Object.keys(repo.index).sort()) {
    if (repo.conflicts.has(p)) continue;
    if (repo.work[p] !== repo.index[p]) unstaged.push([p, p in repo.work ? "modified" : "deleted"]);
  }
  for (const p of [...repo.conflicts].sort()) unmerged.push([p, p in repo.index ? "both modified" : "deleted by us"]);
  const untracked = visibleUntracked(repo).filter((p) => !repo.conflicts.has(p));
  const branch = repo.currentBranch();

  if (opts.short) {
    const lines: string[] = [];
    if (opts.branch) {
      const ab = branch ? aheadBehind(repo, branch) : null;
      lines.push(`## ${branch ?? "HEAD (no branch)"}${ab ? `...${ab.name}${ab.text ? ` [${ab.text}]` : ""}` : ""}`);
    }
    const paths = [...new Set([...staged.map((s) => s[0]), ...unstaged.map((s) => s[0]), ...unmerged.map((s) => s[0])])].sort();
    for (const p of paths) {
      if (repo.conflicts.has(p)) {
        lines.push(`${p in repo.index ? "UU" : "DU"} ${p}`);
        continue;
      }
      const x = staged.find((s) => s[0] === p)?.[1];
      const y = unstaged.find((s) => s[0] === p)?.[1];
      const code = (k: string | undefined) => (k === "new file" ? "A" : k === "deleted" ? "D" : k === "modified" ? "M" : " ");
      lines.push(`${code(x)}${code(y)} ${p}`);
    }
    for (const p of untracked) lines.push(`?? ${p}`);
    return lines.join("\n");
  }

  const out: string[] = [];
  const op = repo.op;
  if (op?.kind === "rebase") {
    out.push(`interactive rebase in progress; onto ${short(op.onto)}`);
    out.push(
      op.branch
        ? `You are currently rebasing branch '${op.branch}' on '${short(op.onto)}'.`
        : `You are currently rebasing detached HEAD on '${short(op.onto)}'.`,
    );
    out.push(unmerged.length ? '  (fix conflicts and then run "git rebase --continue")' : '  (all conflicts fixed: run "git rebase --continue")');
    out.push('  (use "git rebase --skip" to skip this patch)', '  (use "git rebase --abort" to check out the original branch)');
  } else {
    out.push(branch ? `On branch ${branch}` : `HEAD detached at ${short(repo.headId() ?? "")}`);
    if (branch) {
      const up = upstreamSummary(repo, branch);
      if (up) out.push(up);
    }
  }
  if (op?.kind === "merge") {
    if (unmerged.length) out.push("", "You have unmerged paths.", '  (fix conflicts and run "git commit")', '  (use "git merge --abort" to abort the merge)');
    else out.push("", "All conflicts fixed but you are still merging.", '  (use "git commit" to conclude merge)');
  }
  if (op?.kind === "cherry-pick" || op?.kind === "revert") {
    const verb = op.kind === "cherry-pick" ? "cherry-picking" : "reverting";
    out.push(
      "",
      `You are currently ${verb} commit ${short(op.current)}.`,
      unmerged.length ? `  (fix conflicts and run "git ${op.kind} --continue")` : `  (all conflicts fixed: run "git ${op.kind} --continue")`,
      `  (use "git ${op.kind} --skip" to skip this patch)`,
      `  (use "git ${op.kind} --abort" to cancel the ${op.kind} operation)`,
    );
  }
  if (!repo.headId()) out.push("", "No commits yet");
  const section = (title: string, hints: string[], rows: [string, string][]) => {
    if (!rows.length) return;
    out.push("", title, ...hints.map((h) => `  (${h})`));
    for (const [p, kind] of rows) out.push(`\t${`${kind}:`.padEnd(12)}${p}`);
  };
  section("Changes to be committed:", [repo.headId() ? 'use "git restore --staged <file>..." to unstage' : 'use "git rm --cached <file>..." to unstage'], staged);
  section("Unmerged paths:", ['use "git add <file>..." to mark resolution'], unmerged);
  section(
    "Changes not staged for commit:",
    ['use "git add <file>..." to update what will be committed', 'use "git restore <file>..." to discard changes in working directory'],
    unstaged,
  );
  if (untracked.length) {
    out.push("", "Untracked files:", '  (use "git add <file>..." to include in what will be committed)');
    for (const p of untracked) out.push(`\t${p}`);
  }
  if (!staged.length && !unmerged.length) {
    out.push("");
    if (unstaged.length) out.push('no changes added to commit (use "git add" and/or "git commit -a")');
    else if (untracked.length) out.push('nothing added to commit but untracked files present (use "git add" to track)');
    else if (!repo.headId()) out.push('nothing to commit (create/copy files and use "git add" to track)');
    else out.push("nothing to commit, working tree clean");
  }
  return out.join("\n");
}

function status(repo: Repo, args: string[]) {
  const a = parseArgs("status", args, { "-s": false, "-b": false }, { "--short": "-s", "--branch": "-b", "-sb": "-s" });
  return statusText(repo, { short: a.has("-s") || args.includes("-sb"), branch: a.has("-b") || args.includes("-sb") });
}

/** Paths of the working tree and index matching a pathspec. */
function matchPaths(repo: Repo, spec: string, pool: string[]) {
  return pool.filter((p) => matchesPath(p, spec));
}

function add(repo: Repo, args: string[]) {
  const a = parseArgs("add", args, { "-A": false, "-u": false, "-f": false, "-v": false }, { "--all": "-A", "--update": "-u", "--force": "-f", "--verbose": "-v" });
  const specs = [...a.rest, ...(a.paths ?? [])];
  if (!specs.length && !a.has("-A") && !a.has("-u")) fail("Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?");
  const tracked = Object.keys(repo.index);
  const pool = a.has("-u") ? tracked : [...new Set([...Object.keys(repo.work), ...tracked, ...repo.conflicts])];
  const targets = new Set<string>();
  const ignoredHits: string[] = [];
  for (const spec of specs.length ? specs : ["."]) {
    const hits = matchPaths(repo, spec, pool);
    if (!hits.length) fail(`fatal: pathspec '${spec}' did not match any files`);
    const explicit = normPath(spec) !== "." && !spec.includes("*");
    for (const p of hits) {
      if (!(p in repo.index) && isIgnored(repo, p) && !a.has("-f")) {
        if (explicit && hits.length === 1) ignoredHits.push(p);
        continue;
      }
      targets.add(p);
    }
  }
  if (ignoredHits.length)
    fail(
      `The following paths are ignored by one of your .gitignore files:\n${ignoredHits.join("\n")}\nhint: Use -f if you really want to add them.`,
    );
  const out: string[] = [];
  for (const p of [...targets].sort()) {
    if (p in repo.work) {
      if (repo.index[p] !== repo.work[p] && a.has("-v")) out.push(`add '${p}'`);
      repo.index[p] = repo.work[p];
    } else if (p in repo.index) {
      if (a.has("-v")) out.push(`remove '${p}'`);
      delete repo.index[p];
    }
    repo.conflicts.delete(p);
  }
  return out.join("\n");
}

function rm(repo: Repo, args: string[]) {
  const a = parseArgs("rm", args, { "--cached": false, "-r": false, "-f": false, "-q": false }, { "--force": "-f", "--quiet": "-q" });
  const specs = [...a.rest, ...(a.paths ?? [])];
  if (!specs.length) fail("usage: git rm [--cached] [-r] <file>...");
  const out: string[] = [];
  for (const spec of specs) {
    const hits = matchPaths(repo, spec, [...new Set([...Object.keys(repo.index), ...repo.conflicts])]);
    if (!hits.length) fail(`fatal: pathspec '${spec}' did not match any files`);
    if (hits.length > 1 && !a.has("-r") && normPath(spec) !== ".") fail(`fatal: not removing '${spec}' recursively without -r`);
    for (const p of hits) {
      delete repo.index[p];
      repo.conflicts.delete(p);
      if (!a.has("--cached")) delete repo.work[p];
      out.push(`rm '${p}'`);
    }
  }
  return a.has("-q") ? "" : out.join("\n");
}

function mv(repo: Repo, args: string[]) {
  const a = parseArgs("mv", args, { "-f": false });
  if (a.rest.length !== 2) fail("usage: git mv <source> <destination>");
  const [from, to] = a.rest.map(normPath);
  const sources = Object.keys(repo.index).filter((p) => matchesPath(p, from));
  if (!sources.length) fail(`fatal: not under version control, source=${from}, destination=${to}`);
  for (const p of sources) {
    const target = p === from ? to : `${to}/${p.slice(from.length + 1)}`;
    if (target in repo.work && !a.has("-f")) fail(`fatal: destination exists, source=${p}, destination=${target}`);
    repo.index[target] = repo.index[p];
    delete repo.index[p];
    if (p in repo.work) {
      repo.work[target] = repo.work[p];
      delete repo.work[p];
    }
  }
  return "";
}

function restore(repo: Repo, args: string[]) {
  const a = parseArgs("restore", args, { "-S": false, "-W": false, "-s": true }, { "--staged": "-S", "--worktree": "-W", "--source": "-s" });
  const specs = [...a.rest, ...(a.paths ?? [])];
  if (!specs.length) fail("fatal: you must specify path(s) to restore");
  const staged = a.has("-S");
  const worktree = a.has("-W") || !staged;
  const source = a.get("-s");
  const src = source ? treeOf(repo, repo.resolve(source)) : null;
  const headTree = repo.headTree();
  for (const spec of specs) {
    const pool = [...new Set([...Object.keys(repo.work), ...Object.keys(repo.index), ...Object.keys(headTree), ...Object.keys(src ?? {})])];
    const hits = matchPaths(repo, spec, pool);
    if (!hits.length) fail(`error: pathspec '${spec}' did not match any file(s) known to git`);
    for (const p of hits) {
      if (staged) {
        const from = src ?? headTree;
        if (p in from) repo.index[p] = from[p];
        else delete repo.index[p];
        repo.conflicts.delete(p);
      }
      if (worktree) {
        if (!staged && !src && repo.conflicts.has(p)) fail(`error: path '${p}' is unmerged`);
        if (!(p in repo.index) && !src && !staged) continue; // untracked files are not touched
        const from = src ?? repo.index;
        if (p in from) repo.work[p] = from[p];
        else delete repo.work[p];
      }
    }
  }
  return "";
}

function clean(repo: Repo, args: string[]) {
  const a = parseArgs("clean", args, { "-n": false, "-f": false, "-d": false, "-x": false }, { "--dry-run": "-n", "--force": "-f" });
  if (!a.has("-n") && !a.has("-f")) fail("fatal: clean.requireForce defaults to true and neither -i, -n, nor -f given; refusing to clean");
  const victims = repo.untracked().filter((p) => a.has("-x") || !isIgnored(repo, p));
  if (a.has("-n")) return victims.map((p) => `Would remove ${p}`).join("\n");
  for (const p of victims) delete repo.work[p];
  return victims.map((p) => `Removing ${p}`).join("\n");
}

function checkIgnore(repo: Repo, args: string[]) {
  const a = parseArgs("check-ignore", args, { "-v": false });
  const hits = a.rest.map(normPath).filter((p) => isIgnored(repo, p));
  if (!hits.length) throw new GitError("");
  return hits.join("\n");
}

// ---------------------------------------------------------------------------
// Commits
// ---------------------------------------------------------------------------

function commit(repo: Repo, args: string[]) {
  const a = parseArgs(
    "commit",
    args,
    { "-m": true, "-a": false, "--amend": false, "--no-edit": false, "--allow-empty": false, "-q": false, "--fixup": true, "-v": false },
    { "--message": "-m", "--all": "-a", "--quiet": "-q" },
  );
  if (a.has("-a")) {
    for (const p of [...new Set([...Object.keys(repo.index), ...repo.conflicts])]) {
      if (p in repo.work) repo.index[p] = repo.work[p];
      else delete repo.index[p];
      repo.conflicts.delete(p);
    }
  }
  if (a.rest.length) {
    // `git commit file.txt -m ...` commits only those paths: stage them first.
    for (const spec of a.rest) {
      const hits = matchPaths(repo, spec, [...new Set([...Object.keys(repo.work), ...Object.keys(repo.index)])]);
      if (!hits.length) fail(`error: pathspec '${spec}' did not match any file(s) known to git`);
      for (const p of hits) {
        if (p in repo.work) repo.index[p] = repo.work[p];
        else delete repo.index[p];
      }
    }
  }
  if (repo.conflicts.size)
    fail(
      "error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.",
    );

  const headId = repo.headId();
  const head = headId ? repo.commit(headId) : null;
  const amend = a.has("--amend");
  if (amend && !head) fail("fatal: You have nothing to amend.");
  const op = repo.op;

  let message: string | null = a.all("-m").length ? a.all("-m").join("\n\n") : null;
  const fixup = a.get("--fixup");
  if (fixup) message = `fixup! ${firstLine(repo.commit(repo.resolve(fixup)).message)}`;
  if (message === null) {
    if (amend) message = head!.message;
    else if (op?.kind === "merge") message = op.message;
    else if (op?.kind === "cherry-pick") message = repo.commit(op.current).message;
    else if (op?.kind === "revert") message = revertMessage(repo, repo.commit(op.current));
    else if (op?.kind === "rebase" && op.current) message = op.current.message ?? repo.commit(op.current.id).message;
    else if (repo.squashMessage) message = repo.squashMessage;
    else fail('error: the simulator has no text editor: pass the message with -m "..."\nAborting commit due to empty commit message.');
  }
  if (!message!.trim()) fail("Aborting commit due to empty commit message.");

  const merging = op?.kind === "merge";
  const parents = amend ? head!.parents : merging ? [headId!, op.theirs] : headId ? [headId] : [];
  const parentTree = parents[0] ? repo.commit(parents[0]).tree : {};
  if (!a.has("--allow-empty") && !amend && !merging && sameFiles(repo.index, parentTree)) {
    fail(statusText(repo));
  }

  const c = repo.newCommit(parents, repo.index, message!.replace(/\s+$/, ""));
  const kind = amend ? " (amend)" : merging ? " (merge)" : parents.length ? "" : " (initial)";
  repo.setHead(c.id, `commit${kind}: ${firstLine(c.message)}`);
  if (merging) repo.op = null;
  if ((op?.kind === "cherry-pick" || op?.kind === "revert") && !op.rest.length) repo.op = null;
  repo.squashMessage = null;
  if (a.has("-q")) return "";
  const where = repo.currentBranch() ?? "detached HEAD";
  return [`[${where}${parents.length ? "" : " (root-commit)"} ${short(c.id)}] ${firstLine(c.message)}`, repo.stat(parentTree, c.tree)]
    .filter(Boolean)
    .join("\n");
}

function revertMessage(repo: Repo, c: Commit, mainline = 1) {
  const base = `Revert "${firstLine(c.message)}"\n\nThis reverts commit ${c.id}`;
  return c.parents.length > 1 ? `${base}, reversing\nchanges made to ${c.parents[mainline - 1]}.` : `${base}.`;
}

// ---------------------------------------------------------------------------
// History: log, show, diff, reflog
// ---------------------------------------------------------------------------

function formatCommit(repo: Repo, c: Commit, decorations: Map<string, string[]>, oneline: boolean, decorate = true) {
  const deco = decorate && decorations.get(c.id)?.length ? ` (${decorations.get(c.id)!.join(", ")})` : "";
  if (oneline) return [`${short(c.id)}${deco} ${firstLine(c.message)}`];
  const lines = [`commit ${c.id}${deco}`];
  if (c.parents.length > 1) lines.push(`Merge: ${c.parents.map(short).join(" ")}`);
  lines.push(`Author: ${c.author}`, `Date:   ${dateOf(c.seq)}`, "", ...c.message.split("\n").map((l) => (l ? `    ${l}` : "")), "");
  return lines;
}

/** Parses revision arguments (a, ^a, a..b, a...b) into include/exclude lists. */
function revArgs(repo: Repo, revs: string[]) {
  const include: string[] = [];
  const exclude: string[] = [];
  for (const r of revs) {
    if (r.includes("...")) {
      const [x, y] = r.split("...");
      const xi = repo.resolve(x || "HEAD");
      const yi = repo.resolve(y || "HEAD");
      include.push(xi, yi);
      const base = repo.mergeBase(xi, yi);
      if (base) exclude.push(base);
    } else if (r.includes("..")) {
      const [x, y] = r.split("..");
      exclude.push(repo.resolve(x || "HEAD"));
      include.push(repo.resolve(y || "HEAD"));
    } else if (r.startsWith("^")) exclude.push(repo.resolve(r.slice(1)));
    else include.push(repo.resolve(r));
  }
  return { include, exclude };
}

function changedPath(repo: Repo, c: Commit, spec: string) {
  const before = c.parents[0] ? repo.commit(c.parents[0]).tree : {};
  return [...new Set([...Object.keys(before), ...Object.keys(c.tree)])].some((p) => matchesPath(p, spec) && before[p] !== c.tree[p]);
}

function log(repo: Repo, args: string[]) {
  const numeric = args.find((x) => /^-\d+$/.test(x));
  const a = parseArgs(
    "log",
    args.filter((x) => x !== numeric),
    {
      "--oneline": false,
      "--graph": false,
      "--all": false,
      "-n": true,
      "--decorate": false,
      "--no-decorate": false,
      "--first-parent": false,
      "--merges": false,
      "--no-merges": false,
      "--reverse": false,
      "--pretty": true,
      "--stat": false,
      "-p": false,
      "--author": true,
      "--grep": true,
    },
    { "--max-count": "-n", "--format": "--pretty", "--patch": "-p" },
  );
  const oneline = a.has("--oneline") || a.get("--pretty") === "oneline";
  const limit = numeric ? Number(numeric.slice(1)) : a.has("-n") ? Number(a.get("-n")) : Infinity;
  const { include, exclude } = revArgs(repo, a.rest);
  if (a.has("--all")) include.push(...repo.allTips());
  if (!include.length) {
    const head = repo.headId();
    if (!head) fail(`fatal: your current branch '${repo.currentBranch()}' does not have any commits yet`);
    include.push(head!);
  }
  let commits = repo.revList(include, exclude, a.has("--first-parent"));
  if (a.has("--merges")) commits = commits.filter((c) => c.parents.length > 1);
  if (a.has("--no-merges")) commits = commits.filter((c) => c.parents.length <= 1);
  const author = a.get("--author");
  if (author) commits = commits.filter((c) => c.author.toLowerCase().includes(author.toLowerCase()));
  const grep = a.get("--grep");
  if (grep) commits = commits.filter((c) => c.message.toLowerCase().includes(grep.toLowerCase()));
  if (a.paths?.length) commits = commits.filter((c) => a.paths!.some((p) => changedPath(repo, c, p)));
  commits = commits.slice(0, limit);
  if (a.has("--reverse")) commits.reverse();
  const decorations = repo.decorations();
  const decorate = !a.has("--no-decorate");

  const body = (c: Commit) => {
    const lines = formatCommit(repo, c, decorations, oneline, decorate);
    if (a.has("--stat") || a.has("-p")) {
      const before = c.parents[0] ? repo.commit(c.parents[0]).tree : {};
      if (a.has("--stat")) lines.push(...fileStat(repo, before, c.tree).split("\n"), "");
      if (a.has("-p")) lines.push(...treeDiff(before, c.tree).split("\n"), "");
    }
    return lines;
  };

  if (a.has("--graph")) {
    const filtered = new Set(commits.map((c) => c.id));
    return asciiGraph(commits.map((c) => ({ id: c.id, parents: c.parents.filter((p) => filtered.has(p)) })), (id) => body(repo.commit(id)))
      .join("\n")
      .trimEnd();
  }
  return commits
    .flatMap(body)
    .join("\n")
    .replace(/\n+$/, "");
}

function treeDiff(before: Files, after: Files, specs: string[] | null = null) {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .sort()
    .filter((p) => !specs?.length || specs.some((s) => matchesPath(p, s)))
    .map((p) => unifiedDiff(p, before[p], after[p]))
    .filter(Boolean)
    .join("\n");
}

function diff(repo: Repo, args: string[]) {
  const a = parseArgs("diff", args, { "--staged": false, "--stat": false, "--name-only": false, "--name-status": false }, { "--cached": "--staged" });
  let before: Files;
  let after: Files;
  const revs = a.rest.filter((r) => repo.tryResolve(r.split("..")[0] || "HEAD"));
  const specs = [...a.rest.filter((r) => !revs.includes(r)), ...(a.paths ?? [])];
  if (revs.length === 1 && revs[0].includes("..")) {
    const three = revs[0].includes("...");
    const [x, y] = revs[0].split(three ? "..." : "..");
    const xi = repo.resolve(x || "HEAD");
    const yi = repo.resolve(y || "HEAD");
    before = treeOf(repo, three ? repo.mergeBase(xi, yi) : xi);
    after = treeOf(repo, yi);
  } else if (revs.length >= 2) {
    before = treeOf(repo, repo.resolve(revs[0]));
    after = treeOf(repo, repo.resolve(revs[1]));
  } else if (revs.length === 1) {
    before = treeOf(repo, repo.resolve(revs[0]));
    after = a.has("--staged") ? repo.index : trackedWork(repo);
  } else if (a.has("--staged")) {
    before = repo.headTree();
    after = repo.index;
  } else {
    before = repo.index;
    after = trackedWork(repo);
  }
  if (a.has("--name-only") || a.has("--name-status")) {
    return [...new Set([...Object.keys(before), ...Object.keys(after)])]
      .sort()
      .filter((p) => before[p] !== after[p] && (!specs.length || specs.some((s) => matchesPath(p, s))))
      .map((p) => (a.has("--name-status") ? `${before[p] === undefined ? "A" : after[p] === undefined ? "D" : "M"}\t${p}` : p))
      .join("\n");
  }
  if (a.has("--stat")) return fileStat(repo, before, after);
  return treeDiff(before, after, specs);
}

/** The working tree restricted to tracked paths (what `git diff` compares). */
function trackedWork(repo: Repo): Files {
  const out: Files = {};
  for (const p of Object.keys(repo.index)) if (p in repo.work) out[p] = repo.work[p];
  for (const p of repo.conflicts) if (p in repo.work) out[p] = repo.work[p];
  return out;
}

function show(repo: Repo, args: string[]) {
  const a = parseArgs("show", args, { "--stat": false, "--name-only": false, "--oneline": false });
  const target = a.rest[0] ?? "HEAD";
  const colon = target.indexOf(":");
  if (colon >= 0) {
    const tree = treeOf(repo, repo.resolve(target.slice(0, colon) || "HEAD"));
    const path = normPath(target.slice(colon + 1));
    if (!(path in tree)) fail(`fatal: path '${path}' does not exist in '${target.slice(0, colon) || "HEAD"}'`);
    return tree[path].replace(/\n$/, "");
  }
  const out: string[] = [];
  const tag = repo.tags.get(target);
  if (tag?.annotated) out.push(`tag ${target}`, `Tagger: ${tag.annotated.tagger}`, "", tag.annotated.message, "");
  const c = repo.commit(repo.resolve(target));
  out.push(...formatCommit(repo, c, repo.decorations(), a.has("--oneline")));
  const before = c.parents[0] ? repo.commit(c.parents[0]).tree : {};
  if (c.parents.length > 1) return out.join("\n").trimEnd();
  if (a.has("--stat")) out.push(fileStat(repo, before, c.tree));
  else if (a.has("--name-only")) out.push(...Object.keys({ ...before, ...c.tree }).filter((p) => before[p] !== c.tree[p]).sort());
  else out.push(treeDiff(before, c.tree));
  return out.join("\n").trimEnd();
}

function reflog(repo: Repo, args: string[]) {
  const sub = args[0] === "show" ? args.slice(1) : args;
  const a = parseArgs("reflog", sub, { "-n": true }, { "--max-count": "-n" });
  const decorations = repo.decorations();
  const entries = [...repo.reflog].reverse().slice(0, a.has("-n") ? Number(a.get("-n")) : undefined);
  return entries
    .map((e, k) => {
      const deco = decorations.get(e.id)?.length ? ` (${decorations.get(e.id)!.join(", ")})` : "";
      return `${short(e.id)}${deco} HEAD@{${k}}: ${e.message}`;
    })
    .join("\n");
}

function revParse(repo: Repo, args: string[]) {
  const a = parseArgs("rev-parse", args, { "--abbrev-ref": false, "--short": false, "--show-toplevel": false, "--is-inside-work-tree": false });
  if (a.has("--show-toplevel")) return "/repo";
  if (a.has("--is-inside-work-tree")) return "true";
  return a.rest
    .map((r) => {
      if (a.has("--abbrev-ref")) {
        if (r === "HEAD") return repo.currentBranch() ?? "HEAD";
        const up = /^(.*)@\{(upstream|u)\}$/.exec(r);
        if (up) {
          const branch = up[1] || repo.currentBranch() || "";
          const u = repo.upstream.get(branch);
          if (!u) fail(`fatal: no upstream configured for branch '${branch}'`);
          return `${u!.remote}/${u!.branch}`;
        }
        return r;
      }
      const id = repo.resolve(r);
      return a.has("--short") ? short(id) : id;
    })
    .join("\n");
}

function describe(repo: Repo, args: string[]) {
  const a = parseArgs("describe", args, { "--tags": false, "--abbrev": true, "--always": false });
  const start = repo.resolve(a.rest[0] ?? "HEAD");
  const tagsByCommit = new Map<string, string[]>();
  for (const [name, t] of repo.tags) if (a.has("--tags") || t.annotated) tagsByCommit.set(t.target, [...(tagsByCommit.get(t.target) ?? []), name]);
  // Breadth-first walk: the nearest tag wins, counting the commits not contained in it.
  const queue = [start];
  const seen = new Set<string>();
  while (queue.length) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    const names = tagsByCommit.get(id);
    if (names) {
      const name = names.sort().at(-1)!;
      const distance = repo.revList([start], [id]).length;
      return distance ? `${name}-${distance}-g${short(start)}` : name;
    }
    queue.push(...repo.commit(id).parents);
  }
  if (a.has("--always")) return short(start);
  return fail("fatal: No names found, cannot describe anything.");
}

// ---------------------------------------------------------------------------
// Branches and switching
// ---------------------------------------------------------------------------

function branch(repo: Repo, args: string[]) {
  const a = parseArgs(
    "branch",
    args,
    {
      "-d": false,
      "-D": false,
      "-m": false,
      "-M": false,
      "-a": false,
      "-r": false,
      "-v": false,
      "-f": false,
      "-u": true,
      "--merged": false,
      "--no-merged": false,
      "--show-current": false,
      "--unset-upstream": false,
      "-c": false,
    },
    { "--delete": "-d", "--move": "-m", "--all": "-a", "--remotes": "-r", "--verbose": "-v", "--force": "-f", "--set-upstream-to": "-u" },
  );
  if (a.has("--show-current")) return repo.currentBranch() ?? "";
  const current = repo.currentBranch();

  if (a.has("-d") || a.has("-D")) {
    if (!a.rest.length) fail("fatal: branch name required");
    const out: string[] = [];
    for (const name of a.rest) {
      if (a.has("-r")) {
        const id = repo.tracking.get(name);
        if (!id) fail(`error: remote-tracking branch '${name}' not found`);
        repo.tracking.delete(name);
        out.push(`Deleted remote-tracking branch ${name} (was ${short(id!)}).`);
        continue;
      }
      const id = repo.branches.get(name);
      if (!id) fail(`error: branch '${name}' not found`);
      if (name === current) fail(`error: cannot delete branch '${name}' used by worktree at '/repo'`);
      if (a.has("-d") && !a.has("-f")) {
        const up = repo.upstream.get(name);
        const into = (up && repo.tracking.get(`${up.remote}/${up.branch}`)) || repo.headId();
        if (!into || !repo.isAncestor(id!, into))
          fail(`error: the branch '${name}' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ${name}'`);
      }
      repo.branches.delete(name);
      repo.upstream.delete(name);
      out.push(`Deleted branch ${name} (was ${short(id!)}).`);
    }
    return out.join("\n");
  }

  if (a.has("-m") || a.has("-M")) {
    const [from, to] = a.rest.length >= 2 ? a.rest : [current, a.rest[0]];
    if (!from || !to) fail("fatal: branch name required");
    if (!repo.branches.has(from!) && !(from === current && !repo.headId())) fail(`error: refname refs/heads/${from} not found\nfatal: Branch rename failed`);
    assertNewBranch(repo, to!, a.has("-M"));
    const id = repo.branches.get(from!);
    repo.branches.delete(from!);
    if (id) repo.branches.set(to!, id);
    const up = repo.upstream.get(from!);
    repo.upstream.delete(from!);
    if (up) repo.upstream.set(to!, up);
    if (current === from) repo.head = { branch: to! };
    return "";
  }

  if (a.has("-u") || a.has("--unset-upstream")) {
    const name = a.rest[0] ?? current;
    if (!name || !repo.branches.has(name)) fail(`fatal: branch '${name ?? "HEAD"}' does not exist`);
    if (a.has("--unset-upstream")) {
      repo.upstream.delete(name!);
      return "";
    }
    const target = a.get("-u")!;
    const slash = target.indexOf("/");
    if (!repo.tracking.has(target) || slash < 0) fail(`fatal: the requested upstream branch '${target}' does not exist`);
    repo.upstream.set(name!, { remote: target.slice(0, slash), branch: target.slice(slash + 1) });
    return `branch '${name}' set up to track '${target}'.`;
  }

  if (a.rest.length && !a.has("--merged") && !a.has("--no-merged")) {
    const [name, start] = a.rest;
    assertNewBranch(repo, name, a.has("-f"));
    if (name === current && a.has("-f")) fail(`fatal: cannot force update the current branch.`);
    const id = start ? repo.resolve(start) : repo.headId();
    if (!id) fail(`fatal: not a valid object name: '${current}'`);
    repo.branches.set(name, id!);
    if (start && repo.tracking.has(start) && !repo.branches.has(start)) {
      const slash = start.indexOf("/");
      repo.upstream.set(name, { remote: start.slice(0, slash), branch: start.slice(slash + 1) });
      return `branch '${name}' set up to track '${start}'.`;
    }
    return "";
  }

  // Listing
  let names = [...repo.branches.keys()].sort();
  const filterRev = a.has("--merged") || a.has("--no-merged") ? repo.resolve(a.rest[0] ?? "HEAD") : null;
  if (filterRev) {
    const reach = repo.ancestors([filterRev]);
    names = names.filter((n) => reach.has(repo.branches.get(n)!) === a.has("--merged"));
  }
  const width = Math.max(0, ...names.map((n) => n.length));
  const lines: string[] = [];
  const verbose = a.all("-v").length;
  if (!a.has("-r")) {
    if (!current && repo.headId() && !filterRev) lines.push(`* (HEAD detached at ${short(repo.headId()!)})`);
    for (const n of names) {
      const id = repo.branches.get(n)!;
      let line = `${n === current ? "*" : " "} ${verbose ? n.padEnd(width) : n}`;
      if (verbose) {
        const ab = verbose > 1 ? aheadBehind(repo, n) : null;
        line += ` ${short(id)}${ab ? ` [${ab.name}${ab.text ? `: ${ab.text}` : ""}]` : ""} ${firstLine(repo.commit(id).message)}`;
      }
      lines.push(line);
    }
  }
  if (a.has("-a") || a.has("-r")) {
    for (const n of [...repo.tracking.keys()].sort()) {
      const label = a.has("-a") ? `remotes/${n}` : n;
      lines.push(`  ${label}${verbose ? ` ${short(repo.tracking.get(n)!)} ${firstLine(repo.commit(repo.tracking.get(n)!).message)}` : ""}`);
    }
  }
  return lines.join("\n");
}

/** Moves HEAD to `target` (a branch or a detached commit), updating index and working tree. */
function moveTo(repo: Repo, target: Head, _how: string) {
  const fromId = repo.headId();
  const toId = "branch" in target ? (repo.branches.get(target.branch) ?? null) : target.detached;
  const notes: string[] = [];
  const wasDetached = "detached" in repo.head;
  repo.checkoutTree(treeOf(repo, toId), "checkout");
  const leftBehind = wasDetached && fromId && fromId !== toId ? orphaned(repo, fromId) : [];
  const fromLabel = "branch" in repo.head ? repo.head.branch : fromId ? short(fromId) : "";
  const toLabel = "branch" in target ? target.branch : short(target.detached);
  repo.attach(target, `checkout: moving from ${fromLabel} to ${toLabel}`);
  for (const p of [...repo.dirtyPaths()].sort()) notes.push(`${p in repo.work ? "M" : "D"}\t${p}`);
  if (leftBehind.length) {
    notes.unshift(
      `Warning: you are leaving ${plural(leftBehind.length, "commit")} behind, not connected to\nany of your branches:\n\n${leftBehind
        .slice(0, 4)
        .map((c) => `  ${short(c.id)} ${firstLine(c.message)}`)
        .join(
          "\n",
        )}\n\nIf you want to keep ${leftBehind.length === 1 ? "it" : "them"} by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${short(leftBehind[0].id)}\n`,
    );
  }
  return notes;
}

function detachedNote(repo: Repo, rev: string) {
  return `Note: switching to '${rev}'.\n\nYou are in 'detached HEAD' state. You can look around, make experimental\nchanges and commit them, and you can discard any commits you make in this\nstate without impacting any branches by switching back to a branch.\n\nIf you want to create a new branch to retain commits you create, you may\ndo so (now or later) by using -c with the switch command. Example:\n\n  git switch -c <new-branch-name>\n\nHEAD is now at ${headSubject(repo)}`;
}

/** Switches to an existing branch, or creates it from a same-named remote-tracking branch (DWIM). */
function switchToBranch(repo: Repo, name: string, how: string): string {
  if (repo.currentBranch() === name) {
    const up = upstreamSummary(repo, name);
    return [`Already on '${name}'`, up].filter(Boolean).join("\n");
  }
  if (!repo.branches.has(name)) {
    const remoteNames = [...repo.tracking.keys()].filter((t) => t.slice(t.indexOf("/") + 1) === name);
    if (remoteNames.length !== 1) return fail(`error: pathspec '${name}' did not match any file(s) known to git`);
    const tracking = remoteNames[0];
    repo.checkoutTree(treeOf(repo, repo.tracking.get(tracking)!), how);
    repo.branches.set(name, repo.tracking.get(tracking)!);
    repo.upstream.set(name, { remote: tracking.slice(0, tracking.indexOf("/")), branch: name });
    repo.attach({ branch: name }, `checkout: moving from ${repo.headLabel()} to ${name}`);
    return `branch '${name}' set up to track '${tracking}'.\nSwitched to a new branch '${name}'`;
  }
  const notes = moveTo(repo, { branch: name }, how);
  const up = upstreamSummary(repo, name);
  return [...notes, `Switched to branch '${name}'`, up].filter(Boolean).join("\n");
}

function createAndSwitch(repo: Repo, name: string, start: string | undefined, force: boolean, how: string, track?: string) {
  assertNewBranch(repo, name, force);
  const id = start ? repo.resolve(start) : repo.headId();
  if (!id) {
    // Unborn branch: just rename the future branch.
    repo.head = { branch: name };
    return `Switched to a new branch '${name}'`;
  }
  const existed = repo.branches.get(name);
  repo.checkoutTree(treeOf(repo, id), how);
  repo.branches.set(name, id);
  const prev = repo.headLabel();
  repo.attach({ branch: name }, `checkout: moving from ${prev} to ${name}`);
  const lines: string[] = [];
  const trackFrom = track ?? (start && repo.tracking.has(start) ? start : undefined);
  if (trackFrom) {
    repo.upstream.set(name, { remote: trackFrom.slice(0, trackFrom.indexOf("/")), branch: trackFrom.slice(trackFrom.indexOf("/") + 1) });
    lines.push(`branch '${name}' set up to track '${trackFrom}'.`);
  }
  lines.push(existed && force ? `Reset branch '${name}'` : `Switched to a new branch '${name}'`);
  return lines.join("\n");
}

function previousTarget(repo: Repo) {
  if (!repo.previous) return fail("error: no previous branch to switch to");
  return repo.previous;
}

function checkout(repo: Repo, args: string[]) {
  const a = parseArgs("checkout", args, { "-b": true, "-B": true, "-t": false, "-f": false, "--detach": false, "-q": false }, { "--track": "-t", "--force": "-f", "--quiet": "-q" });
  if (a.has("-b") || a.has("-B")) {
    const name = a.get("-b") ?? a.get("-B")!;
    return createAndSwitch(repo, name, a.rest[0], a.has("-B"), "checkout");
  }
  if (a.has("-t")) {
    const tracking = a.rest[0];
    if (!tracking || !repo.tracking.has(tracking)) fail(`fatal: '${tracking ?? ""}' is not a remote-tracking branch`);
    return createAndSwitch(repo, tracking!.slice(tracking!.indexOf("/") + 1), tracking, false, "checkout", tracking);
  }
  // checkout [<rev>] -- <paths>
  if (a.paths) {
    const src = a.rest[0] ? treeOf(repo, repo.resolve(a.rest[0])) : null;
    for (const spec of a.paths) {
      const pool = Object.keys(src ?? repo.index);
      const hits = matchPaths(repo, spec, pool);
      if (!hits.length) fail(`error: pathspec '${spec}' did not match any file(s) known to git`);
      for (const p of hits) {
        if (src) repo.index[p] = src[p];
        repo.work[p] = (src ?? repo.index)[p];
      }
    }
    return a.rest[0] ? "" : `Updated ${plural(a.paths.length, "path")} from the index`;
  }
  const target = a.rest[0];
  if (!target) fail("error: the simulator needs a branch or commit: git checkout <branch>");
  if (target === "-") {
    const prev = previousTarget(repo);
    if ("branch" in prev) return switchToBranch(repo, prev.branch, "checkout");
    moveTo(repo, prev, "checkout");
    return detachedNote(repo, short(prev.detached));
  }
  if (repo.branches.has(target!) && !a.has("--detach")) return switchToBranch(repo, target!, "checkout");
  const id = repo.tryResolve(target!);
  if (id) {
    const notes = moveTo(repo, { detached: id }, "checkout");
    return [...notes, detachedNote(repo, target!)].join("\n");
  }
  // Not a revision: a remote branch to track, or a file to restore from the index.
  if ([...repo.tracking.keys()].some((t) => t.slice(t.indexOf("/") + 1) === target)) return switchToBranch(repo, target!, "checkout");
  const files = a.rest.flatMap((spec) => matchPaths(repo, spec, Object.keys(repo.index)));
  if (files.length) {
    for (const p of files) repo.work[p] = repo.index[p];
    return `Updated ${plural(files.length, "path")} from the index`;
  }
  return fail(`error: pathspec '${target}' did not match any file(s) known to git`);
}

function switchCmd(repo: Repo, args: string[]) {
  const a = parseArgs("switch", args, { "-c": true, "-C": true, "-d": false, "-t": false, "-f": false, "-q": false }, {
    "--create": "-c",
    "--force-create": "-C",
    "--detach": "-d",
    "--track": "-t",
    "--force": "-f",
    "--discard-changes": "-f",
    "--quiet": "-q",
  });
  if (a.has("-c") || a.has("-C")) return createAndSwitch(repo, a.get("-c") ?? a.get("-C")!, a.rest[0], a.has("-C"), "switch");
  const target = a.rest[0];
  if (!target) fail("fatal: missing branch or commit argument");
  if (target === "-") {
    const prev = previousTarget(repo);
    if ("branch" in prev) return switchToBranch(repo, prev.branch, "switch");
    moveTo(repo, prev, "switch");
    return `HEAD is now at ${headSubject(repo)}`;
  }
  if (a.has("-d")) {
    const id = repo.resolve(target!);
    const notes = moveTo(repo, { detached: id }, "switch");
    return [...notes, `HEAD is now at ${headSubject(repo)}`].join("\n");
  }
  if (a.has("-t")) {
    if (!repo.tracking.has(target!)) fail(`fatal: '${target}' is not a remote-tracking branch`);
    return createAndSwitch(repo, target!.slice(target!.indexOf("/") + 1), target, false, "switch", target);
  }
  if (repo.branches.has(target!) || [...repo.tracking.keys()].some((t) => t.slice(t.indexOf("/") + 1) === target)) return switchToBranch(repo, target!, "switch");
  if (repo.tryResolve(target!))
    fail(`fatal: a branch is expected, got '${target}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`);
  return fail(`fatal: invalid reference: ${target}`);
}

// ---------------------------------------------------------------------------
// Merge, rebase, cherry-pick, revert
// ---------------------------------------------------------------------------

type MergeOpts = { noFf?: boolean; ffOnly?: boolean; squash?: boolean; message?: string; reflogName?: string };

/** Merges commit `theirs` into HEAD. `describe` is how the message names it ("branch 'x'"). */
export function mergeCommitInto(repo: Repo, theirs: string, describe: string, label: string, opts: MergeOpts = {}): string {
  const head = repo.headId();
  const name = opts.reflogName ?? label;
  if (repo.op) fail(repo.op.kind === "merge" ? "error: Merging is not possible because you have unmerged files." : `error: a ${repo.op.kind} is in progress`);
  if (repo.conflicts.size) fail("error: Merging is not possible because you have unmerged files.");

  if (!head) {
    repo.checkoutTree(treeOf(repo, theirs), "merge");
    repo.setHead(theirs, `merge ${name}: Fast-forward`);
    return `Fast-forward`;
  }
  if (repo.isAncestor(theirs, head)) return "Already up to date.";
  const canFf = repo.isAncestor(head, theirs);
  if (opts.ffOnly && !canFf) fail("fatal: Not possible to fast-forward, aborting.");

  if (canFf && !opts.noFf && !opts.squash) {
    const before = repo.headTree();
    repo.checkoutTree(treeOf(repo, theirs), "merge");
    repo.origHead = head;
    repo.setHead(theirs, `merge ${name}: Fast-forward`);
    return [`Updating ${short(head)}..${short(theirs)}`, "Fast-forward", fileStat(repo, before, treeOf(repo, theirs))].filter(Boolean).join("\n");
  }

  const base = repo.mergeBase(head, theirs);
  const ours = repo.headTree();
  const result = repo.threeWay(treeOf(repo, base), ours, treeOf(repo, theirs), "HEAD", label);
  const conflicts = repo.applyMerge(result, "merge");
  const message = opts.message ?? mergeMessage(repo, describe);
  repo.origHead = head;

  if (opts.squash) {
    repo.squashMessage = `Squashed commit of the following:\n\n${repo
      .revList([theirs], [head])
      .map((c) => `commit ${c.id}\n    ${firstLine(c.message)}`)
      .join("\n\n")}`;
    if (conflicts.length) fail("Squash commit -- not updating HEAD\nAutomatic merge failed; fix conflicts and then commit the result.", result.messages.join("\n"));
    return [...result.messages, "Squash commit -- not updating HEAD"].join("\n");
  }
  if (conflicts.length) {
    repo.op = { kind: "merge", theirs, message, squash: false };
    return fail("Automatic merge failed; fix conflicts and then commit the result.", result.messages.join("\n"));
  }
  const c = repo.newCommit([head, theirs], repo.index, message);
  repo.setHead(c.id, `merge ${name}: Merge made by the 'ort' strategy.`);
  return [...result.messages, "Merge made by the 'ort' strategy.", fileStat(repo, ours, c.tree)].filter(Boolean).join("\n");
}

function merge(repo: Repo, args: string[]) {
  const a = parseArgs(
    "merge",
    args,
    { "--no-ff": false, "--ff-only": false, "--ff": false, "--squash": false, "-m": true, "--abort": false, "--continue": false, "--no-edit": false, "-q": false },
    { "--message": "-m", "--quiet": "-q" },
  );
  if (a.has("--abort")) {
    if (repo.op?.kind !== "merge" && !repo.squashMessage) fail("fatal: There is no merge to abort (MERGE_HEAD missing).");
    repo.resetHard(repo.headTree());
    repo.op = null;
    repo.squashMessage = null;
    return "";
  }
  if (a.has("--continue")) {
    if (repo.op?.kind !== "merge") fail("fatal: There is no merge in progress (MERGE_HEAD missing).");
    return commit(repo, []);
  }
  if (a.rest.length > 1) fail("error: the simulator merges one branch at a time (octopus merges are not supported)");
  let rev = a.rest[0];
  if (!rev) {
    const branch = repo.currentBranch();
    const up = branch ? repo.upstream.get(branch) : undefined;
    if (!up) fail("fatal: No remote for the current branch.");
    rev = `${up!.remote}/${up!.branch}`;
  }
  const theirs = repo.tryResolve(rev!);
  if (!theirs) fail(`merge: ${rev} - not something we can merge`);
  return mergeCommitInto(repo, theirs!, repo.describeRev(rev!, theirs!), rev!, {
    noFf: a.has("--no-ff"),
    ffOnly: a.has("--ff-only"),
    squash: a.has("--squash"),
    message: a.all("-m").length ? a.all("-m").join("\n\n") : undefined,
  });
}

function applyPickResult(repo: Repo, c: Commit, base: Files, theirs: Files, label: string) {
  const result = repo.threeWay(base, repo.headTree(), theirs, "HEAD", label);
  const conflicts = repo.applyMerge(result, "cherry-pick");
  return { conflicts, messages: result.messages };
}

function pickHint(kind: "cherry-pick" | "revert", c: Commit) {
  return `error: could not ${kind === "revert" ? "revert" : "apply"} ${short(c.id)}... ${firstLine(c.message)}\nhint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git ${kind} --continue".\nhint: You can instead skip this commit with "git ${kind} --skip".\nhint: To abort and get back to the state before "git ${kind}",\nhint: run "git ${kind} --abort".`;
}

/** Applies the next commits of a cherry-pick or revert sequence. */
function runSequence(repo: Repo, kind: "cherry-pick" | "revert", ids: string[], origHead: string, opts: { x?: boolean; mainline?: number }) {
  const out: string[] = [];
  const queue = [...ids];
  while (queue.length) {
    const c = repo.commit(queue.shift()!);
    const mainline = opts.mainline ?? 0;
    if (c.parents.length > 1 && !mainline) fail(`error: commit ${c.id} is a merge but no -m option was given.\nfatal: ${kind} failed`);
    const parent = c.parents[(mainline || 1) - 1];
    const parentTree = parent ? repo.commit(parent).tree : {};
    const label = `${short(c.id)} (${firstLine(c.message)})`;
    const { conflicts, messages } =
      kind === "cherry-pick" ? applyPickResult(repo, c, parentTree, c.tree, label) : applyPickResult(repo, c, c.tree, parentTree, `parent of ${label}`);
    out.push(...messages);
    repo.op =
      kind === "cherry-pick"
        ? { kind, current: c.id, rest: queue.slice(), origHead }
        : { kind, current: c.id, rest: queue.slice(), origHead, mainline: mainline || 1 };
    if (conflicts.length) fail(pickHint(kind, c), out.join("\n"));
    out.push(finishPick(repo, kind, c, opts));
  }
  repo.op = null;
  return out.filter(Boolean).join("\n");
}

function finishPick(repo: Repo, kind: "cherry-pick" | "revert", c: Commit, opts: { x?: boolean; mainline?: number }) {
  const head = repo.headId()!;
  const before = repo.headTree();
  if (sameFiles(repo.index, before)) {
    fail(
      `The previous ${kind} is now empty, possibly due to conflict resolution.\nIf you wish to commit it anyway, use:\n\n    git commit --allow-empty\n\nOtherwise, please use 'git ${kind} --skip'`,
    );
  }
  const message = kind === "revert" ? revertMessage(repo, c, opts.mainline || 1) : opts.x ? `${c.message}\n\n(cherry picked from commit ${c.id})` : c.message;
  const made = repo.newCommit([head], repo.index, message, kind === "revert" ? repo.author : c.author);
  repo.setHead(made.id, `${kind}: ${firstLine(made.message)}`);
  return [`[${repo.currentBranch() ?? "detached HEAD"} ${short(made.id)}] ${firstLine(made.message)}`, repo.stat(before, made.tree)].join("\n");
}

function sequencerCommand(repo: Repo, kind: "cherry-pick" | "revert", args: string[]) {
  const a = parseArgs(kind, args, { "--continue": false, "--abort": false, "--skip": false, "-x": false, "-m": true, "--no-edit": false, "-e": false }, { "--mainline": "-m" });
  const op = repo.op?.kind === kind ? repo.op : null;
  if (a.has("--abort") || a.has("--continue") || a.has("--skip")) {
    if (!op) fail(`error: no ${kind} in progress`);
    if (a.has("--abort")) {
      repo.op = null;
      repo.resetHard(treeOf(repo, op!.origHead));
      if ("branch" in repo.head) repo.branches.set(repo.head.branch, op!.origHead);
      else repo.head = { detached: op!.origHead };
      return "";
    }
    let out = "";
    if (a.has("--continue")) {
      if (repo.conflicts.size) fail(`error: Committing is not possible because you have unmerged files.\nfatal: ${kind} failed`);
      if (!sameFiles(repo.index, repo.headTree())) out = finishPick(repo, kind, repo.commit(op!.current), { mainline: "mainline" in op! ? op.mainline : 1 });
    } else repo.resetHard(repo.headTree());
    const rest = op!.rest;
    repo.op = null;
    const more = rest.length ? runSequence(repo, kind, rest, op!.origHead, { mainline: "mainline" in op! ? op.mainline : undefined }) : "";
    return [out, more].filter(Boolean).join("\n");
  }
  if (repo.op) fail(`error: a ${repo.op.kind} is in progress\nhint: try "git ${repo.op.kind} (--continue | --abort | --skip)"`);
  if (!a.rest.length) fail(`fatal: empty commit set passed`);
  const head = repo.headId();
  if (!head) fail(`fatal: can't ${kind} into an empty head`);
  if (repo.dirtyPaths().size && [...repo.dirtyPaths()].some((p) => repo.index[p] !== repo.headTree()[p]))
    fail(`error: your local changes would be overwritten by ${kind}.\nhint: commit your changes or stash them to proceed.\nfatal: ${kind} failed`);
  const ids: string[] = [];
  for (const r of a.rest) {
    if (r.includes("..")) {
      const { include, exclude } = revArgs(repo, [r]);
      ids.push(...repo.revList(include, exclude).reverse().map((c) => c.id));
    } else ids.push(repo.resolve(r));
  }
  return runSequence(repo, kind, ids, head!, { x: a.has("-x"), mainline: a.has("-m") ? Number(a.get("-m")) : undefined });
}

/** Orders a rebase todo list like `--autosquash`: fixup!/squash! commits right after their target. */
function autosquash(repo: Repo, todo: { id: string; message?: string; squashInto?: boolean }[]) {
  const out: { id: string; message?: string; squashInto?: boolean }[] = [];
  const later: typeof todo = [];
  for (const item of todo) {
    const msg = repo.commit(item.id).message;
    if (/^(fixup|squash)! /.test(msg)) later.push(item);
    else out.push(item);
  }
  for (const item of later) {
    const msg = repo.commit(item.id).message;
    const subject = msg.replace(/^(fixup|squash)! /, "").split("\n")[0];
    const at = out.findIndex((t) => firstLine(repo.commit(t.id).message) === subject);
    if (at < 0) {
      out.push(item);
      continue;
    }
    let pos = at + 1;
    while (pos < out.length && out[pos].squashInto) pos++;
    const isSquash = msg.startsWith("squash! ");
    out.splice(pos, 0, { id: item.id, squashInto: true, message: isSquash ? `\u0000squash\u0000${msg.split("\n").slice(1).join("\n").trim()}` : undefined });
  }
  return out;
}

function rebaseStep(repo: Repo): string {
  const op = repo.op;
  if (op?.kind !== "rebase") return "";
  const out: string[] = [];
  while (op.todo.length) {
    const item = op.todo.shift()!;
    op.current = item;
    const c = repo.commit(item.id);
    const base = c.parents[0] ? repo.commit(c.parents[0]).tree : {};
    const result = repo.threeWay(base, repo.headTree(), c.tree, "HEAD", `${short(c.id)} (${firstLine(c.message)})`);
    const conflicts = repo.applyMerge(result, "rebase");
    out.push(...result.messages.filter((m) => m.startsWith("CONFLICT")));
    if (conflicts.length) {
      fail(
        `error: could not apply ${short(c.id)}... ${firstLine(c.message)}\nhint: Resolve all conflicts manually, mark them as resolved with\nhint: "git add/rm <conflicted_files>", then run "git rebase --continue".\nhint: You can instead skip this commit: run "git rebase --skip".\nhint: To abort and get back to the state before "git rebase", run "git rebase --abort".`,
        out.join("\n"),
      );
    }
    commitRebaseItem(repo);
  }
  op.current = null;
  const finalId = repo.headId()!;
  repo.op = null;
  if (op.branch) {
    repo.branches.set(op.branch, finalId);
    repo.head = { branch: op.branch };
    repo.log(finalId, `rebase (finish): returning to refs/heads/${op.branch}`);
  }
  out.push(`Successfully rebased and updated ${op.branch ? `refs/heads/${op.branch}` : "detached HEAD"}.`);
  return out.join("\n");
}

function commitRebaseItem(repo: Repo) {
  const op = repo.op;
  if (op?.kind !== "rebase" || !op.current) return;
  const item = op.current;
  const c = repo.commit(item.id);
  const head = repo.commit(repo.headId()!);
  if (item.squashInto) {
    let message = head.message;
    if (item.message?.startsWith("\u0000squash\u0000")) {
      const extra = item.message.slice("\u0000squash\u0000".length);
      if (extra) message = `${head.message}\n\n${extra}`;
    }
    const made = repo.newCommit(head.parents, repo.index, message, head.author);
    repo.setHead(made.id, `rebase (${item.message ? "squash" : "fixup"}): ${firstLine(made.message)}`);
  } else {
    if (sameFiles(repo.index, head.tree)) return; // the change is already there: drop the commit
    const made = repo.newCommit([head.id], repo.index, item.message ?? c.message, c.author);
    repo.setHead(made.id, `rebase (pick): ${firstLine(made.message)}`);
  }
  op.current = null;
}

/** Starts a rebase of HEAD onto `onto`, replaying the commits in `upstream..HEAD`. */
export function startRebase(repo: Repo, upstream: string, onto: string, ontoLabel: string, opts: { interactive?: boolean; autosquash?: boolean } = {}) {
  if (repo.op) fail("fatal: It seems that there is already a rebase-merge directory, and\nI wonder if you are in the middle of another rebase.");
  const head = repo.headId();
  if (!head) fail("fatal: invalid upstream: the branch has no commits");
  if (repo.dirtyPaths().size) fail("error: cannot rebase: You have unstaged changes.\nerror: Please commit or stash them.");
  const branch = repo.currentBranch();
  const candidates = repo.revList([head!], [upstream]).filter((c) => c.parents.length <= 1).reverse();
  const upstreamPatches = new Set(repo.revList([upstream], [head!]).map((c) => repo.patchId(c)));
  let todo = candidates.filter((c) => !upstreamPatches.has(repo.patchId(c))).map((c) => ({ id: c.id }) as { id: string; message?: string; squashInto?: boolean });
  if (opts.autosquash) todo = autosquash(repo, todo);
  const alreadyThere = repo.isAncestor(onto, head!) && repo.revList([head!], [onto]).every((c) => c.parents.length <= 1) && repo.mergeBase(head!, onto) === onto;
  if (alreadyThere && upstream === onto && !opts.interactive) return `Current branch ${branch ?? "HEAD"} is up to date.`;
  repo.origHead = head;
  repo.checkoutTree(treeOf(repo, onto), "rebase");
  repo.head = { detached: onto };
  repo.log(onto, `rebase (start): checkout ${ontoLabel}`);
  repo.op = { kind: "rebase", onto, todo, current: null, branch, origHead: head!, ontoLabel };
  return rebaseStep(repo);
}

function rebase(repo: Repo, args: string[]) {
  const a = parseArgs(
    "rebase",
    args,
    { "--continue": false, "--abort": false, "--skip": false, "--onto": true, "-i": false, "--autosquash": false, "--no-autosquash": false },
    { "--interactive": "-i" },
  );
  const op = repo.op?.kind === "rebase" ? repo.op : null;
  if (a.has("--abort")) {
    if (!op) fail("fatal: No rebase in progress?");
    repo.op = null;
    repo.resetHard(treeOf(repo, op!.origHead));
    if (op!.branch) {
      repo.branches.set(op!.branch, op!.origHead);
      repo.head = { branch: op!.branch };
    } else repo.head = { detached: op!.origHead };
    repo.log(op!.origHead, `rebase (abort): returning to ${op!.branch ? `refs/heads/${op!.branch}` : short(op!.origHead)}`);
    return "";
  }
  if (a.has("--continue")) {
    if (!op) fail("fatal: No rebase in progress?");
    if (repo.conflicts.size)
      fail("error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.");
    if (repo.dirtyPaths().size && [...repo.dirtyPaths()].some((p) => repo.work[p] !== repo.index[p]))
      fail("error: you have unstaged changes.\nhint: stage them with 'git add' (or discard them) and run 'git rebase --continue' again");
    commitRebaseItem(repo);
    return rebaseStep(repo);
  }
  if (a.has("--skip")) {
    if (!op) fail("fatal: No rebase in progress?");
    repo.resetHard(repo.headTree());
    op!.current = null;
    return rebaseStep(repo);
  }
  if (op) fail("fatal: It seems that there is already a rebase-merge directory, and\nI wonder if you are in the middle of another rebase.");

  const [upstreamArg, branchArg] = a.rest;
  const out: string[] = [];
  if (branchArg) out.push(switchToBranch(repo, branchArg, "rebase"));
  let upstreamRev = upstreamArg;
  if (!upstreamRev) {
    const b = repo.currentBranch();
    const up = b ? repo.upstream.get(b) : undefined;
    if (!up) fail("There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against.");
    upstreamRev = `${up!.remote}/${up!.branch}`;
  }
  const upstream = repo.resolve(upstreamRev!);
  const ontoRev = a.get("--onto");
  const onto = ontoRev ? repo.resolve(ontoRev) : upstream;
  const interactive = a.has("-i");
  if (interactive && !a.has("--autosquash") && !repo.config.get("rebase.autoSquash"))
    out.push("hint: the simulator has no editor: the todo list is used as generated (every commit is picked)");
  out.push(startRebase(repo, upstream, onto, ontoRev ?? upstreamRev!, { interactive, autosquash: (interactive || a.has("--autosquash")) && !a.has("--no-autosquash") }));
  return out.filter(Boolean).join("\n");
}

// ---------------------------------------------------------------------------
// Reset, tag, stash
// ---------------------------------------------------------------------------

function reset(repo: Repo, args: string[]) {
  const a = parseArgs("reset", args, { "--soft": false, "--mixed": false, "--hard": false, "--keep": false, "-q": false }, { "--quiet": "-q" });
  const mode = a.has("--soft") ? "soft" : a.has("--hard") ? "hard" : a.has("--keep") ? "keep" : "mixed";
  let rev = "HEAD";
  let specs = a.paths ?? [];
  if (a.rest.length) {
    if (repo.tryResolve(a.rest[0]) && !(a.rest.length === 1 && !repo.headId())) {
      rev = a.rest[0];
      specs = [...a.rest.slice(1), ...specs];
    } else specs = [...a.rest, ...specs];
  }
  if (specs.length) {
    if (mode !== "mixed") fail(`fatal: Cannot do ${mode} reset with paths.`);
    const src = rev === "HEAD" && !repo.headId() ? {} : treeOf(repo, repo.resolve(rev));
    for (const spec of specs) {
      const hits = matchPaths(repo, spec, [...new Set([...Object.keys(repo.index), ...Object.keys(src)])]);
      for (const p of hits) {
        if (p in src) repo.index[p] = src[p];
        else delete repo.index[p];
        repo.conflicts.delete(p);
      }
    }
    return unstagedAfterReset(repo);
  }
  const target = repo.resolve(rev);
  const before = repo.headId();
  if (mode === "keep" && [...repo.dirtyPaths()].some((p) => treeOf(repo, target)[p] !== repo.headTree()[p]))
    fail("error: Entry would be overwritten by merge. Cannot merge.\nfatal: Could not reset index file to revision.");
  repo.origHead = before;
  if ("branch" in repo.head) repo.branches.set(repo.head.branch, target);
  else repo.head = { detached: target };
  repo.log(target, `reset: moving to ${rev}`);
  if (mode === "soft") return "";
  if (repo.op && repo.op.kind !== "rebase") repo.op = null;
  repo.squashMessage = null;
  const tree = treeOf(repo, target);
  if (mode === "hard") {
    repo.resetHard(tree);
    return `HEAD is now at ${headSubject(repo)}`;
  }
  if (mode === "keep") {
    repo.checkoutTree(tree);
    return "";
  }
  repo.index = { ...tree };
  repo.conflicts.clear();
  return a.has("-q") ? "" : unstagedAfterReset(repo);
}

function unstagedAfterReset(repo: Repo) {
  const rows = Object.keys(repo.index)
    .sort()
    .filter((p) => repo.work[p] !== repo.index[p])
    .map((p) => `${p in repo.work ? "M" : "D"}\t${p}`);
  return rows.length ? `Unstaged changes after reset:\n${rows.join("\n")}` : "";
}

function tag(repo: Repo, args: string[]) {
  const a = parseArgs("tag", args, { "-a": false, "-m": true, "-d": false, "-l": false, "-f": false, "-n": false }, { "--annotate": "-a", "--message": "-m", "--delete": "-d", "--list": "-l", "--force": "-f" });
  if (a.has("-d")) {
    if (!a.rest.length) fail("fatal: tag name required");
    return a.rest
      .map((name) => {
        const t = repo.tags.get(name);
        if (!t) fail(`error: tag '${name}' not found.`);
        repo.tags.delete(name);
        return `Deleted tag '${name}' (was ${short(t!.target)})`;
      })
      .join("\n");
  }
  const list = a.has("-l") || a.has("-n") || !a.rest.length;
  if (list) {
    const pattern = a.rest[0];
    const re = pattern ? new RegExp(`^${pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`) : null;
    return [...repo.tags.keys()]
      .filter((n) => !re || re.test(n))
      .sort((x, y) => x.localeCompare(y, "en", { numeric: true }))
      .map((n) => {
        if (!a.has("-n")) return n;
        const t = repo.tags.get(n)!;
        return `${n.padEnd(15)} ${t.annotated ? firstLine(t.annotated.message) : firstLine(repo.commit(t.target).message)}`;
      })
      .join("\n");
  }
  const [name, rev] = a.rest;
  if (!validRefName(name)) fail(`fatal: '${name}' is not a valid tag name.`);
  if (repo.tags.has(name) && !a.has("-f")) fail(`fatal: tag '${name}' already exists`);
  const target = repo.resolve(rev ?? "HEAD");
  const annotated = a.has("-a") || a.has("-m");
  if (annotated && !a.has("-m")) fail('error: the simulator has no text editor: pass the tag message with -m "..."');
  const old = repo.tags.get(name);
  repo.tags.set(name, { target, annotated: annotated ? { message: a.all("-m").join("\n\n"), tagger: repo.author } : null });
  return old && a.has("-f") ? `Updated tag '${name}' (was ${short(old.target)})` : "";
}

function stashRef(arg: string | undefined) {
  if (!arg) return 0;
  const m = /^(?:stash@\{)?(\d+)\}?$/.exec(arg);
  if (!m) fail(`error: ${arg} is not a valid reference`);
  return Number(m![1]);
}

function stash(repo: Repo, args: string[]) {
  const sub = args[0] && !args[0].startsWith("-") ? args[0] : "push";
  const rest = args[0] && !args[0].startsWith("-") ? args.slice(1) : args;
  const head = repo.headId();

  if (sub === "push" || sub === "save") {
    const a = parseArgs("stash", rest, { "-m": true, "-u": false, "-k": false }, { "--message": "-m", "--include-untracked": "-u", "--keep-index": "-k" });
    if (!head) fail("You do not have the initial commit yet");
    const untracked = a.has("-u") ? visibleUntracked(repo) : [];
    if (!repo.dirtyPaths().size && !untracked.length) return "No local changes to save";
    if (repo.conflicts.size) fail("error: could not write index: you have unmerged files");
    const work: Files = {};
    for (const p of new Set([...Object.keys(repo.index), ...Object.keys(repo.headTree())])) if (p in repo.work) work[p] = repo.work[p];
    for (const p of untracked) work[p] = repo.work[p];
    const msg = sub === "save" ? rest.join(" ") : a.get("-m");
    const branchName = repo.currentBranch() ?? "(no branch)";
    const message = msg ? `On ${branchName}: ${msg}` : `WIP on ${branchName}: ${headSubject(repo)}`;
    repo.stash.unshift({ message, base: head!, index: { ...repo.index }, work, branch: branchName });
    const keepIndex = a.has("-k") ? { ...repo.index } : null;
    repo.resetHard(repo.headTree());
    for (const p of untracked) delete repo.work[p];
    if (keepIndex) {
      repo.index = keepIndex;
      for (const p of Object.keys(keepIndex)) repo.work[p] = keepIndex[p];
    }
    return `Saved working directory and index state ${message}`;
  }
  if (sub === "list") return repo.stash.map((s, k) => `stash@{${k}}: ${s.message}`).join("\n");
  if (sub === "clear") {
    repo.stash = [];
    return "";
  }
  const k = stashRef(rest.find((x) => !x.startsWith("-")));
  const entry = repo.stash[k];
  if (!entry) fail(repo.stash.length ? `error: stash@{${k}} is not a valid reference` : "No stash entries found.");
  const id = `stash@{${k}}`;
  if (sub === "drop") {
    repo.stash.splice(k, 1);
    return `Dropped ${id} (${short(hashHex(entry!.message + k))})`;
  }
  if (sub === "show") {
    const base = repo.commit(entry!.base).tree;
    return fileStat(repo, base, entry!.work);
  }
  if (sub === "apply" || sub === "pop") {
    const base = repo.commit(entry!.base).tree;
    const ours = repo.headTree();
    const result = repo.threeWay(base, ours, entry!.work, "Updated upstream", "Stashed changes");
    const conflicts = repo.applyMerge(result, "merge");
    // Applied changes come back unstaged, except files that were newly added to the index.
    for (const p of Object.keys(result.merged)) {
      if (conflicts.includes(p)) continue;
      if (p in ours) repo.index[p] = ours[p];
      else if (!(p in entry!.index)) delete repo.index[p];
    }
    for (const p of Object.keys(ours)) if (!(p in result.merged) && !conflicts.includes(p)) repo.index[p] = ours[p];
    const msgs = [...result.messages];
    if (conflicts.length) {
      repo.op = null;
      return fail(sub === "pop" ? "The stash entry is kept in case you need it again." : "", msgs.join("\n"));
    }
    const out = [...msgs, statusText(repo)];
    if (sub === "pop") {
      repo.stash.splice(k, 1);
      out.push(`Dropped ${id} (${short(hashHex(entry!.message + k))})`);
    }
    return out.join("\n");
  }
  if (sub === "branch") {
    const name = rest[0];
    if (!name) fail("fatal: branch name required");
    createAndSwitch(repo, name, entry!.base, false, "stash");
    return stash(repo, ["pop", `stash@{${k}}`]);
  }
  return fail(`error: unknown subcommand: ${sub}\nusage: git stash [push | list | show | pop | apply | drop | clear | branch]`);
}

// ---------------------------------------------------------------------------
// Remotes: remote, clone, push, fetch, pull
// ---------------------------------------------------------------------------

export function serverFor(repo: Repo, url: string): RemoteRepo {
  let s = repo.servers.get(url);
  if (!s) {
    s = { url, branches: new Map(), tags: new Map() };
    repo.servers.set(url, s);
  }
  return s;
}

function remoteByName(repo: Repo, name: string): RemoteRepo {
  const url = repo.remotes.get(name);
  if (!url)
    fail(`fatal: '${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`);
  return serverFor(repo, url!);
}

function remote(repo: Repo, args: string[]) {
  const sub = args[0] && !args[0].startsWith("-") ? args[0] : null;
  const a = parseArgs("remote", sub ? args.slice(1) : args, { "-v": false }, { "--verbose": "-v" });
  if (!sub)
    return [...repo.remotes.entries()]
      .sort()
      .map(([n, url]) => (a.has("-v") ? `${n}\t${url} (fetch)\n${n}\t${url} (push)` : n))
      .join("\n");
  if (sub === "add") {
    const [name, url] = a.rest;
    if (!name || !url) fail("usage: git remote add <name> <url>");
    if (repo.remotes.has(name)) fail(`error: remote ${name} already exists.`);
    repo.remotes.set(name, url);
    serverFor(repo, url);
    return "";
  }
  if (sub === "remove" || sub === "rm") {
    const name = a.rest[0];
    if (!repo.remotes.has(name)) fail(`error: No such remote: '${name}'`);
    repo.remotes.delete(name);
    for (const t of [...repo.tracking.keys()]) if (t.startsWith(`${name}/`)) repo.tracking.delete(t);
    for (const [b, up] of [...repo.upstream]) if (up.remote === name) repo.upstream.delete(b);
    return "";
  }
  if (sub === "rename") {
    const [from, to] = a.rest;
    const url = repo.remotes.get(from);
    if (!url) fail(`error: No such remote: '${from}'`);
    repo.remotes.delete(from);
    repo.remotes.set(to, url!);
    for (const [t, id] of [...repo.tracking]) if (t.startsWith(`${from}/`)) {
      repo.tracking.delete(t);
      repo.tracking.set(`${to}/${t.slice(from.length + 1)}`, id);
    }
    for (const [b, up] of repo.upstream) if (up.remote === from) repo.upstream.set(b, { ...up, remote: to });
    return "";
  }
  if (sub === "get-url") return repo.remotes.get(a.rest[0]) ?? fail(`error: No such remote '${a.rest[0]}'`);
  if (sub === "set-url") {
    const [name, url] = a.rest;
    if (!repo.remotes.has(name)) fail(`error: No such remote '${name}'`);
    repo.remotes.set(name, url);
    serverFor(repo, url);
    return "";
  }
  if (sub === "show") {
    const name = a.rest[0] ?? "origin";
    const server = remoteByName(repo, name);
    return [
      `* remote ${name}`,
      `  Fetch URL: ${server.url}`,
      `  Push  URL: ${server.url}`,
      "  Remote branches:",
      ...[...server.branches.keys()].sort().map((b) => `    ${b.padEnd(16)} ${repo.tracking.has(`${name}/${b}`) ? "tracked" : "new (next fetch will store in remotes/" + name + ")"}`),
    ].join("\n");
  }
  if (sub === "prune") return fetch(repo, [a.rest[0] ?? "origin", "--prune"]);
  return fail(`error: unknown subcommand: ${sub}`);
}

function fetchRemote(repo: Repo, name: string, prune: boolean) {
  const server = remoteByName(repo, name);
  const lines: string[] = [];
  for (const [b, id] of [...server.branches].sort()) {
    const key = `${name}/${b}`;
    const old = repo.tracking.get(key);
    if (old === id) continue;
    if (!old) lines.push(` * [new branch]      ${b.padEnd(10)} -> ${key}`);
    else if (repo.isAncestor(old, id)) lines.push(`   ${short(old)}..${short(id)}  ${b.padEnd(10)} -> ${key}`);
    else lines.push(` + ${short(old)}...${short(id)} ${b.padEnd(10)} -> ${key}  (forced update)`);
    repo.tracking.set(key, id);
  }
  if (prune) {
    for (const key of [...repo.tracking.keys()].sort()) {
      if (key.startsWith(`${name}/`) && !server.branches.has(key.slice(name.length + 1))) {
        repo.tracking.delete(key);
        lines.push(` - [deleted]         (none)     -> ${key}`);
      }
    }
  }
  for (const [t, ref] of [...server.tags].sort()) {
    if (repo.tags.has(t)) continue;
    repo.tags.set(t, { ...ref });
    lines.push(` * [new tag]         ${t.padEnd(10)} -> ${t}`);
  }
  return lines.length ? [`From ${server.url}`, ...lines].join("\n") : "";
}

function fetch(repo: Repo, args: string[]) {
  const a = parseArgs("fetch", args, { "--all": false, "-p": false, "--tags": false, "-q": false }, { "--prune": "-p", "--quiet": "-q" });
  const names = a.has("--all") ? [...repo.remotes.keys()] : [a.rest[0] ?? defaultRemote(repo)];
  const out = names.map((n) => fetchRemote(repo, n, a.has("-p"))).filter(Boolean);
  return a.has("-q") ? "" : out.join("\n");
}

function defaultRemote(repo: Repo) {
  const b = repo.currentBranch();
  const up = b ? repo.upstream.get(b) : undefined;
  if (up) return up.remote;
  if (repo.remotes.has("origin")) return "origin";
  const first = [...repo.remotes.keys()][0];
  return first ?? fail("fatal: No remote repository specified.  Please, specify either a URL or a\nremote name from which new revisions should be fetched.");
}

function clone(repo: Repo, args: string[]) {
  const a = parseArgs("clone", args, { "-b": true, "-o": true }, { "--branch": "-b", "--origin": "-o" });
  const url = a.rest[0];
  if (!url) fail("fatal: You must specify a repository to clone.");
  if (repo.initialized || Object.keys(repo.work).length) fail("fatal: destination path '.' already exists and is not an empty directory.");
  const server = repo.servers.get(url!);
  if (!server) fail(`fatal: repository '${url}' not found`);
  const name = a.get("-o") ?? "origin";
  repo.initialized = true;
  repo.remotes.set(name, url!);
  fetchRemote(repo, name, false);
  const branchName = a.get("-b") ?? (server!.branches.has("main") ? "main" : server!.branches.has("master") ? "master" : [...server!.branches.keys()][0]);
  const out = [`Cloning into '.'...`];
  if (!branchName) {
    repo.head = { branch: "main" };
    out.push("warning: You appear to have cloned an empty repository.");
    return out.join("\n");
  }
  const tip = server!.branches.get(branchName);
  if (!tip) fail(`fatal: Remote branch ${branchName} not found in upstream ${name}`);
  repo.branches.set(branchName, tip!);
  repo.upstream.set(branchName, { remote: name, branch: branchName });
  repo.head = { branch: branchName };
  repo.index = { ...repo.commit(tip!).tree };
  repo.work = { ...repo.commit(tip!).tree };
  repo.log(tip!, `clone: from ${url}`);
  out.push("done.");
  return out.join("\n");
}

function push(repo: Repo, args: string[]) {
  const a = parseArgs(
    "push",
    args,
    { "-u": false, "-f": false, "--force-with-lease": false, "--tags": false, "-d": false, "--all": false, "-q": false, "--follow-tags": false },
    { "--set-upstream": "-u", "--force": "-f", "--delete": "-d", "--quiet": "-q" },
  );
  const current = repo.currentBranch();
  let remoteName = a.rest[0];
  let specs = a.rest.slice(1);
  if (!remoteName) {
    remoteName = defaultRemote(repo);
    if (!a.has("--tags") && !a.has("--all")) {
      if (!current) fail("fatal: You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>");
      const up = repo.upstream.get(current!);
      if (!up)
        fail(
          `fatal: The current branch ${current} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${remoteName} ${current}\n`,
        );
      specs = [`${current}:${up!.branch}`];
    }
  }
  if (!repo.remotes.has(remoteName) && !repo.servers.has(remoteName)) remoteByName(repo, remoteName);
  const server = repo.remotes.has(remoteName) ? serverFor(repo, repo.remotes.get(remoteName)!) : repo.servers.get(remoteName)!;
  const trackingName = repo.remotes.has(remoteName) ? remoteName : null;
  if (!specs.length && !a.has("--tags") && !a.has("--all")) {
    if (!current) fail("fatal: You are not currently on a branch.");
    const up = repo.upstream.get(current!);
    specs = [`${current}:${up && up.remote === remoteName ? up.branch : current}`];
  }
  if (a.has("--all")) specs.push(...[...repo.branches.keys()].sort());

  const lines: string[] = [];
  const notes: string[] = [];
  let rejected: "fetch first" | "non-fast-forward" | "stale info" | null = null;
  for (const spec of specs) {
    if (a.has("-d") || spec.startsWith(":")) {
      const name = spec.replace(/^:/, "");
      if (server.branches.delete(name)) lines.push(` - [deleted]         ${name}`);
      else if (server.tags.delete(name)) lines.push(` - [deleted]         ${name}`);
      else fail(`error: unable to delete '${name}': remote ref does not exist\nerror: failed to push some refs to '${server.url}'`);
      if (trackingName) repo.tracking.delete(`${trackingName}/${name}`);
      continue;
    }
    const [srcRaw, dstRaw] = spec.includes(":") ? spec.split(":") : [spec, spec];
    const src = srcRaw === "HEAD" ? (current ?? "HEAD") : srcRaw;
    const dst = dstRaw === "HEAD" ? (current ?? "HEAD") : dstRaw;
    const forced = a.has("-f") || srcRaw.startsWith("+");
    const srcName = src.replace(/^\+/, "");
    if (repo.tags.has(srcName) && !repo.branches.has(srcName)) {
      const t = repo.tags.get(srcName)!;
      if (server.tags.get(srcName)?.target === t.target) continue;
      if (server.tags.has(srcName) && !forced) {
        lines.push(` ! [rejected]        ${srcName} -> ${srcName} (already exists)`);
        rejected = rejected ?? "non-fast-forward";
        continue;
      }
      server.tags.set(srcName, { ...t });
      lines.push(` * [new tag]         ${srcName} -> ${srcName}`);
      continue;
    }
    const local = repo.tryResolve(srcName);
    if (!local) fail(`error: src refspec ${srcName} does not match any\nerror: failed to push some refs to '${server.url}'`);
    const remoteTip = server.branches.get(dst);
    if (remoteTip === local) continue;
    if (remoteTip && !repo.isAncestor(remoteTip, local!)) {
      const expected = trackingName ? repo.tracking.get(`${trackingName}/${dst}`) : undefined;
      if (a.has("--force-with-lease") && !a.has("-f")) {
        if (expected !== remoteTip) {
          lines.push(` ! [rejected]        ${srcName} -> ${dst} (stale info)`);
          rejected = "stale info";
          continue;
        }
      } else if (!forced) {
        const known = repo.commits.has(remoteTip) && [...repo.tracking.values()].some((t) => repo.isAncestor(remoteTip, t));
        lines.push(` ! [rejected]        ${srcName} -> ${dst} (${known ? "non-fast-forward" : "fetch first"})`);
        rejected = known ? "non-fast-forward" : "fetch first";
        continue;
      }
      lines.push(` + ${short(remoteTip)}...${short(local!)} ${srcName} -> ${dst} (forced update)`);
    } else if (remoteTip) lines.push(`   ${short(remoteTip)}..${short(local!)}  ${srcName} -> ${dst}`);
    else lines.push(` * [new branch]      ${srcName} -> ${dst}`);
    server.branches.set(dst, local!);
    if (trackingName) repo.tracking.set(`${trackingName}/${dst}`, local!);
    if (a.has("-u") && repo.branches.has(srcName) && trackingName) {
      repo.upstream.set(srcName, { remote: trackingName, branch: dst });
      notes.push(`branch '${srcName}' set up to track '${trackingName}/${dst}'.`);
    }
  }
  if (a.has("--tags") || a.has("--follow-tags")) {
    for (const [t, ref] of [...repo.tags].sort()) {
      if (a.has("--follow-tags") && !ref.annotated) continue;
      if (server.tags.get(t)?.target === ref.target) continue;
      if (server.tags.has(t) && !a.has("-f")) {
        lines.push(` ! [rejected]        ${t} -> ${t} (already exists)`);
        continue;
      }
      server.tags.set(t, { ...ref });
      lines.push(` * [new tag]         ${t} -> ${t}`);
    }
  }
  if (!lines.length && !rejected) return "Everything up-to-date";
  const out = [`To ${server.url}`, ...lines, ...notes].join("\n");
  if (rejected) {
    const hint =
      rejected === "fetch first"
        ? "hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: 'git pull' before pushing again."
        : rejected === "stale info"
          ? "hint: The remote branch moved since your last fetch: --force-with-lease refused\nhint: to overwrite work you have not seen. Fetch, look, then decide."
          : "hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use 'git pull' before pushing again.";
    fail(`error: failed to push some refs to '${server.url}'\n${hint}`, out);
  }
  return a.has("-q") ? "" : out;
}

function pull(repo: Repo, args: string[]) {
  const a = parseArgs("pull", args, { "-r": false, "--no-rebase": false, "--ff-only": false, "--ff": false, "--no-ff": false, "-q": false }, { "--rebase": "-r", "--quiet": "-q" });
  const branch = repo.currentBranch();
  if (!branch) fail("You are not currently on a branch.\nPlease specify which branch you want to merge with.");
  let remoteName = a.rest[0];
  let remoteBranch = a.rest[1];
  if (!remoteName || !remoteBranch) {
    const up = repo.upstream.get(branch!);
    if (!up && !remoteBranch)
      fail(
        `There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=origin/<branch> ${branch}\n`,
      );
    remoteName = remoteName ?? up!.remote;
    remoteBranch = remoteBranch ?? up!.branch;
  }
  const fetched = fetchRemote(repo, remoteName, false);
  const key = `${remoteName}/${remoteBranch}`;
  const theirs = repo.tracking.get(key);
  if (!theirs) fail(`fatal: couldn't find remote ref ${remoteBranch}`);
  const head = repo.headId();
  const out = [fetched];
  const url = repo.remotes.get(remoteName) ?? remoteName;
  const rebaseCfg = repo.config.get("pull.rebase");
  const ffCfg = repo.config.get("pull.ff");
  const useRebase = a.has("-r") || (!a.has("--no-rebase") && rebaseCfg === "true");
  const ffOnly = a.has("--ff-only") || (ffCfg === "only" && !a.has("--ff") && !a.has("-r") && !a.has("--no-rebase"));

  if (head && repo.isAncestor(theirs!, head)) {
    out.push("Already up to date.");
    return out.filter(Boolean).join("\n");
  }
  const canFf = !head || repo.isAncestor(head, theirs!);
  if (useRebase && head && !canFf) {
    out.push(startRebase(repo, theirs!, theirs!, key));
    return out.filter(Boolean).join("\n");
  }
  if (!canFf) {
    if (ffOnly) fail("fatal: Not possible to fast-forward, aborting.", out.filter(Boolean).join("\n"));
    if (!a.has("--no-rebase") && rebaseCfg === undefined && !a.has("--no-ff") && !a.has("--ff"))
      fail(
        "hint: You have divergent branches and need to specify how to reconcile them.\nhint: You can do so by running one of the following commands sometime before\nhint: your next pull:\nhint:\nhint:   git config pull.rebase false  # merge\nhint:   git config pull.rebase true   # rebase\nhint:   git config pull.ff only       # fast-forward only\nhint:\nhint: You can replace \"git config\" with \"git config --global\" to set a default\nhint: preference for all repositories. You can also pass --rebase, --no-rebase,\nhint: or --ff-only on the command line to override the configured default per\nhint: invocation.\nfatal: Need to specify how to reconcile divergent branches.",
        out.filter(Boolean).join("\n"),
      );
  }
  const describeText = `branch '${remoteBranch}' of ${url}`;
  try {
    out.push(mergeCommitInto(repo, theirs!, describeText, key, { noFf: a.has("--no-ff"), reflogName: `pull: ${key}` }));
  } catch (e) {
    if (e instanceof GitError) throw new GitError(e.message, [...out, e.output].filter(Boolean).join("\n"));
    throw e;
  }
  return out.filter(Boolean).join("\n");
}

// ---------------------------------------------------------------------------
// Dispatcher
// ---------------------------------------------------------------------------

export const GIT_COMMANDS: Record<string, (repo: Repo, args: string[]) => string> = {
  init,
  config,
  status,
  add,
  rm,
  mv,
  restore,
  clean,
  "check-ignore": checkIgnore,
  commit,
  log,
  diff,
  show,
  reflog,
  "rev-parse": revParse,
  describe,
  branch,
  checkout,
  switch: switchCmd,
  merge,
  rebase,
  "cherry-pick": (repo, args) => sequencerCommand(repo, "cherry-pick", args),
  revert: (repo, args) => sequencerCommand(repo, "revert", args),
  reset,
  tag,
  stash,
  remote,
  clone,
  fetch,
  push,
  pull,
  // Lazy: flow.ts imports this module back.
  flow: (repo, args) => gitFlow(repo, args),
};

/** Commands that work outside a repository. */
const NO_REPO = new Set(["init", "clone", "config", "help", "version", "--version"]);

export function runGit(repo: Repo, args: string[]): string {
  const [name, ...rest] = args;
  if (!name || name === "help" || name === "--help") return GIT_HELP;
  if (name === "version" || name === "--version") return "git version 2.47.0 (assay simulator)";
  const cmd = GIT_COMMANDS[name];
  if (!cmd) {
    const close = Object.keys(GIT_COMMANDS).find((k) => k.startsWith(name.slice(0, 3)));
    return fail(`git: '${name}' is not a git command. See 'git help'.${close ? `\n\nThe most similar command is\n\t${close}` : ""}`);
  }
  if (!NO_REPO.has(name)) repo.requireRepo();
  return cmd(repo, rest);
}

export const GIT_HELP = `Commands the simulator understands:

start a working area     init, clone, config
work on the current change  add, mv, restore, rm, clean, stash
examine history and state   status, log, diff, show, reflog, describe, rev-parse
grow and tweak history    branch, switch, checkout, commit, merge, rebase,
                          cherry-pick, revert, reset, tag
collaborate               remote, fetch, pull, push
git-flow                  git flow init | feature | release | hotfix | bugfix

Shell: echo, printf, cat, ls, touch, rm, mv, mkdir, sed -i, clear, help
Simulated teammate: teammate commit <branch> "<message>" <file>=<content>`;
