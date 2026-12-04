/**
 * The state of a simulated Git repository: commits, refs, the index, the working tree, remotes,
 * stashes, the reflog and any operation in progress (merge, rebase, cherry-pick, revert).
 * Everything is plain data, deterministic and synchronous, so the same script always produces the
 * same repository (and the same commit ids) in the browser and in Node.
 */
import { joinLines, lineStats, merge3, splitLines } from "./diff";

export type Files = Record<string, string>;

export type Commit = {
  id: string;
  parents: string[];
  tree: Files;
  message: string;
  author: string;
  /** Logical clock: every new commit gets the next number. It stands in for the commit date. */
  seq: number;
};

export type TagRef = { target: string; annotated: { message: string; tagger: string } | null };

export type Head = { branch: string } | { detached: string };

export type StashEntry = { message: string; base: string; index: Files; work: Files; branch: string };

export type RemoteRepo = { url: string; branches: Map<string, string>; tags: Map<string, TagRef> };


export type Upstream = { remote: string; branch: string };

export type SequencerOp =
  | { kind: "merge"; theirs: string; message: string; squash: false }
  | { kind: "cherry-pick"; current: string; rest: string[]; origHead: string }
  | { kind: "revert"; current: string; rest: string[]; origHead: string; mainline: number }
  | {
      kind: "rebase";
      onto: string;
      /** Commits still to replay, oldest first, with an optional message override (autosquash). */
      todo: { id: string; message?: string; squashInto?: boolean }[];
      current: { id: string; message?: string; squashInto?: boolean } | null;
      branch: string | null;
      origHead: string;
      ontoLabel: string;
    };

export class GitError extends Error {
  constructor(
    message: string,
    /** Output printed before the failure (e.g. the "Auto-merging" lines of a conflicted merge). */
    public readonly output = "",
  ) {
    super(message);
  }
}

export const fail = (message: string, output = ""): never => {
  throw new GitError(message, output);
};

/** 40 hex characters derived from `input` (not SHA-1, but stable and well spread). */
export function hashHex(input: string): string {
  let out = "";
  for (let round = 0; round < 5; round++) {
    let h = (0x811c9dc5 ^ Math.imul(round + 1, 0x9e3779b9)) >>> 0;
    for (let k = 0; k < input.length; k++) {
      h ^= input.charCodeAt(k);
      h = Math.imul(h, 0x01000193);
    }
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    out += (h >>> 0).toString(16).padStart(8, "0");
  }
  return out;
}

export const short = (id: string) => id.slice(0, 7);
export const firstLine = (message: string) => message.split("\n")[0];
const sortedKeys = (o: Files) => Object.keys(o).sort();

export function sameFiles(a: Files, b: Files) {
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  return ka.every((k) => k in b && a[k] === b[k]);
}

/** Normalises a user-typed path: "./src/app.js" → "src/app.js", "src/" → "src". */
export function normPath(p: string) {
  return p
    .replace(/\\/g, "/")
    .replace(/^(\.\/)+/, "")
    .replace(/\/+$/, "")
    .replace(/\/\.\//g, "/");
}

/** Does `path` fall under the pathspec `spec` ("." matches everything, "src" matches "src/a.js")? */
export function matchesPath(path: string, spec: string) {
  const s = normPath(spec);
  if (s === "." || s === "" || s === "*") return true;
  if (s.includes("*")) {
    const re = new RegExp(`^${s.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
    return re.test(path) || re.test(path.split("/").pop() ?? "");
  }
  return path === s || path.startsWith(`${s}/`);
}

export const DEFAULT_AUTHOR = "You <you@example.com>";

export class Repo {
  initialized = false;
  commits = new Map<string, Commit>();
  branches = new Map<string, string>();
  tags = new Map<string, TagRef>();
  head: Head = { branch: "main" };
  /** The branch (or commit) HEAD pointed at before the last switch, for `git switch -`. */
  previous: Head | null = null;
  index: Files = {};
  work: Files = {};
  /** Paths with an unresolved conflict. */
  conflicts = new Set<string>();
  op: SequencerOp | null = null;
  /** Set by `git merge --squash`: the next commit is an ordinary one. */
  squashMessage: string | null = null;
  stash: StashEntry[] = [];
  reflog: { id: string; message: string }[] = [];
  origHead: string | null = null;
  /** Remote name → URL. */
  remotes = new Map<string, string>();
  /** The simulated servers, by URL: each is a bare repository sharing this object store. */
  servers = new Map<string, RemoteRepo>();
  /** Remote-tracking branches: "origin/main" → commit id. */
  tracking = new Map<string, string>();
  upstream = new Map<string, Upstream>();
  config = new Map<string, string>([["user.name", "You"], ["user.email", "you@example.com"]]);
  /** git-flow settings once `git flow init` ran. */
  flow: { main: string; develop: string } | null = null;
  seq = 0;

  get author() {
    return `${this.config.get("user.name") ?? "You"} <${this.config.get("user.email") ?? "you@example.com"}>`;
  }

  requireRepo() {
    if (!this.initialized) fail("fatal: not a git repository (or any of the parent directories): .git");
  }

  // ---------------------------------------------------------------------------
  // Commits and refs
  // ---------------------------------------------------------------------------

  commit(id: string): Commit {
    const c = this.commits.get(id);
    if (!c) fail(`fatal: bad object ${id}`);
    return c!;
  }

  newCommit(parents: string[], tree: Files, message: string, author = this.author): Commit {
    const seq = ++this.seq;
    const body = JSON.stringify([parents, sortedKeys(tree).map((k) => [k, tree[k]]), message, author, seq]);
    const commit: Commit = { id: hashHex(body), parents, tree: { ...tree }, message, author, seq };
    this.commits.set(commit.id, commit);
    return commit;
  }

  /** The commit HEAD points at, or null on an unborn branch (before the first commit). */
  headId(): string | null {
    if ("detached" in this.head) return this.head.detached;
    return this.branches.get(this.head.branch) ?? null;
  }

  headTree(): Files {
    const id = this.headId();
    return id ? this.commit(id).tree : {};
  }

  currentBranch(): string | null {
    return "branch" in this.head ? this.head.branch : null;
  }

  /** Moves HEAD (and the current branch, unless detached) to `id`, writing a reflog entry. */
  setHead(id: string, reflogMessage: string) {
    if ("branch" in this.head) this.branches.set(this.head.branch, id);
    else this.head = { detached: id };
    this.log(id, reflogMessage);
  }

  log(id: string, message: string) {
    this.reflog.push({ id, message });
  }

  /** Points HEAD at a branch or a commit without touching files (callers update the trees). */
  attach(target: Head, reflogMessage: string) {
    const before = this.head;
    this.head = target;
    if (JSON.stringify(before) !== JSON.stringify(target)) this.previous = before;
    const id = this.headId();
    if (id) this.log(id, reflogMessage);
  }

  headLabel() {
    return "branch" in this.head ? this.head.branch : short(this.head.detached);
  }

  // ---------------------------------------------------------------------------
  // Revisions
  // ---------------------------------------------------------------------------

  /** Resolves a revision (branch, tag, hash prefix, HEAD~2, main^2, origin/main, HEAD@{1}…) to a commit id. */
  resolve(rev: string): string {
    const id = this.tryResolve(rev);
    if (!id) fail(`fatal: ambiguous argument '${rev}': unknown revision or path not in the working tree.`);
    return id!;
  }

  tryResolve(rev: string): string | null {
    const m = /^(.*?)((?:[~^]\d*)*)$/.exec(rev.trim());
    if (!m) return null;
    let id = this.resolveName(m[1] || "HEAD");
    if (!id) return null;
    const suffix = m[2];
    const re = /([~^])(\d*)/g;
    let step: RegExpExecArray | null;
    while ((step = re.exec(suffix))) {
      const n = step[2] === "" ? 1 : Number(step[2]);
      const commit: Commit | undefined = this.commits.get(id!);
      if (!commit) return null;
      if (step[1] === "~") {
        let cur: string | undefined = id!;
        for (let k = 0; k < n; k++) {
          cur = this.commits.get(cur!)?.parents[0];
          if (!cur) return null;
        }
        id = cur!;
      } else if (n === 0) {
        id = commit.id;
      } else {
        const parent: string | undefined = commit.parents[n - 1];
        if (!parent) return null;
        id = parent;
      }
    }
    return id;
  }

  private resolveName(name: string): string | null {
    if (name === "HEAD" || name === "@") return this.headId();
    if (name === "ORIG_HEAD") return this.origHead;
    if (name === "MERGE_HEAD") return this.op?.kind === "merge" ? this.op.theirs : null;
    if (name === "CHERRY_PICK_HEAD") return this.op?.kind === "cherry-pick" ? this.op.current : null;
    const reflog = /^(?:HEAD)?@\{(\d+)\}$/.exec(name);
    if (reflog) {
      const entry = this.reflog[this.reflog.length - 1 - Number(reflog[1])];
      return entry?.id ?? null;
    }
    const clean = name.replace(/^refs\/(heads|tags|remotes)\//, "");
    if (this.branches.has(clean)) return this.branches.get(clean)!;
    if (this.tags.has(clean)) return this.tags.get(clean)!.target;
    if (this.tracking.has(clean)) return this.tracking.get(clean)!;
    if (this.remotes.has(clean)) {
      const tip = this.tracking.get(`${clean}/HEAD`) ?? this.tracking.get(`${clean}/main`) ?? this.tracking.get(`${clean}/master`);
      if (tip) return tip;
    }
    if (/^[0-9a-f]{4,40}$/.test(clean)) {
      const hits = [...this.commits.keys()].filter((k) => k.startsWith(clean));
      if (hits.length === 1) return hits[0];
      if (hits.length > 1) fail(`error: short object ID ${clean} is ambiguous`);
    }
    return null;
  }

  /** How a revision reads in a merge message: "branch 'x'", "tag 'v1'", "remote-tracking branch 'origin/x'"… */
  describeRev(rev: string, id: string) {
    const clean = rev.replace(/^refs\/(heads|tags|remotes)\//, "");
    if (this.branches.has(clean)) return `branch '${clean}'`;
    if (this.tags.has(clean)) return `tag '${clean}'`;
    if (this.tracking.has(clean)) return `remote-tracking branch '${clean}'`;
    return `commit '${short(id)}'`;
  }

  // ---------------------------------------------------------------------------
  // History
  // ---------------------------------------------------------------------------

  /** Every commit reachable from `ids` (including them). */
  ancestors(ids: Iterable<string>): Set<string> {
    const seen = new Set<string>();
    const stack = [...ids];
    while (stack.length) {
      const id = stack.pop()!;
      if (seen.has(id)) continue;
      seen.add(id);
      stack.push(...(this.commits.get(id)?.parents ?? []));
    }
    return seen;
  }

  isAncestor(ancestor: string, of: string) {
    return this.ancestors([of]).has(ancestor);
  }

  /** The best common ancestor of two commits (null for unrelated histories). */
  mergeBase(a: string, b: string): string | null {
    const ofA = this.ancestors([a]);
    const common = [...this.ancestors([b])].filter((id) => ofA.has(id));
    if (!common.length) return null;
    // Keep the common ancestors that are not ancestors of another common ancestor; prefer the newest.
    const best = common.filter((c) => !common.some((other) => other !== c && this.isAncestor(c, other)));
    best.sort((x, y) => this.commit(y).seq - this.commit(x).seq);
    return best[0];
  }

  /** Commits reachable from `include` but not from `exclude`, newest first. */
  revList(include: string[], exclude: string[] = [], firstParent = false): Commit[] {
    const hidden = this.ancestors(exclude);
    const seen = new Set<string>();
    const out: Commit[] = [];
    const stack = [...include];
    while (stack.length) {
      const id = stack.pop()!;
      if (seen.has(id) || hidden.has(id)) continue;
      seen.add(id);
      const c = this.commit(id);
      out.push(c);
      stack.push(...(firstParent ? c.parents.slice(0, 1) : c.parents));
    }
    return out.sort((x, y) => y.seq - x.seq);
  }

  /** Branch, tag and HEAD labels pointing at each commit, as `git log --decorate` shows them. */
  decorations(): Map<string, string[]> {
    const out = new Map<string, string[]>();
    const add = (id: string | null | undefined, label: string) => {
      if (!id) return;
      out.set(id, [...(out.get(id) ?? []), label]);
    };
    const headId = this.headId();
    if ("detached" in this.head) add(headId, "HEAD");
    for (const name of [...this.branches.keys()].sort()) {
      const id = this.branches.get(name)!;
      add(id, "branch" in this.head && this.head.branch === name ? `HEAD -> ${name}` : name);
    }
    for (const name of [...this.tracking.keys()].sort()) add(this.tracking.get(name), name);
    for (const name of [...this.tags.keys()].sort()) add(this.tags.get(name)!.target, `tag: ${name}`);
    // HEAD -> branch first, like Git.
    for (const [id, labels] of out) out.set(id, labels.sort((a, b) => Number(b.startsWith("HEAD")) - Number(a.startsWith("HEAD"))));
    return out;
  }

  /** Every ref tip: branches, tags, remote-tracking branches, HEAD and remote branches. */
  allTips(): string[] {
    const tips = [...this.branches.values(), ...[...this.tags.values()].map((t) => t.target), ...this.tracking.values()];
    for (const r of this.servers.values()) tips.push(...r.branches.values(), ...[...r.tags.values()].map((t) => t.target));
    const head = this.headId();
    if (head) tips.push(head);
    if (this.op?.kind === "merge") tips.push(this.op.theirs);
    return tips;
  }

  // ---------------------------------------------------------------------------
  // Trees
  // ---------------------------------------------------------------------------

  /** Paths whose staged or working copy differs from HEAD (tracked files only). */
  dirtyPaths(): Set<string> {
    const head = this.headTree();
    const out = new Set<string>();
    for (const p of new Set([...Object.keys(head), ...Object.keys(this.index)])) {
      if (head[p] !== this.index[p] || (p in this.index && this.work[p] !== this.index[p]) || this.conflicts.has(p)) out.add(p);
    }
    return out;
  }

  untracked(): string[] {
    return Object.keys(this.work)
      .filter((p) => !(p in this.index))
      .sort();
  }

  /**
   * Switches the working tree and index from HEAD's tree to `target`, keeping local changes that
   * don't collide with it (like `git switch`). Throws without touching anything when they do.
   */
  checkoutTree(target: Files, action = "checkout") {
    const current = this.headTree();
    const dirty = this.dirtyPaths();
    const blocked = [...dirty].filter((p) => target[p] !== current[p]).sort();
    if (blocked.length)
      fail(
        `error: Your local changes to the following files would be overwritten by ${action}:\n${blocked.map((p) => `\t${p}`).join("\n")}\nPlease commit your changes or stash them before you switch branches.\nAborting`,
      );
    const clobbered = this.untracked().filter((p) => p in target && target[p] !== this.work[p]);
    if (clobbered.length)
      fail(
        `error: The following untracked working tree files would be overwritten by ${action}:\n${clobbered.map((p) => `\t${p}`).join("\n")}\nPlease move or remove them before you switch branches.\nAborting`,
      );
    const untracked = new Set(this.untracked());
    const index: Files = {};
    const work: Files = {};
    for (const p of new Set([...Object.keys(current), ...Object.keys(target), ...Object.keys(this.index), ...Object.keys(this.work)])) {
      if (dirty.has(p)) {
        if (p in this.index) index[p] = this.index[p];
        if (p in this.work) work[p] = this.work[p];
      } else if (untracked.has(p)) {
        work[p] = this.work[p];
      } else if (p in target) {
        index[p] = target[p];
        work[p] = target[p];
      }
    }
    this.index = index;
    this.work = work;
  }

  /** `git reset --hard`: index and working tree become `tree`; untracked files stay. */
  resetHard(tree: Files) {
    const work: Files = { ...tree };
    for (const p of this.untracked()) if (!(p in tree)) work[p] = this.work[p];
    this.index = { ...tree };
    this.work = work;
    this.conflicts.clear();
  }

  /**
   * Three-way merge of trees. Clean paths go to the index and working tree; conflicted ones get
   * markers in the working tree and are listed in `conflicts`.
   */
  threeWay(base: Files, ours: Files, theirs: Files, oursLabel: string, theirsLabel: string) {
    const merged: Files = {};
    const work: Files = {};
    const conflicts: string[] = [];
    const messages: string[] = [];
    for (const p of [...new Set([...Object.keys(base), ...Object.keys(ours), ...Object.keys(theirs)])].sort()) {
      const b = base[p];
      const o = ours[p];
      const t = theirs[p];
      let result: string | undefined;
      if (o === t) result = o;
      else if (b === o) result = t;
      else if (b === t) result = o;
      else if (o !== undefined && t !== undefined) {
        messages.push(`Auto-merging ${p}`);
        const m = merge3(splitLines(b ?? ""), splitLines(o), splitLines(t), oursLabel, theirsLabel);
        if (m.conflict) {
          conflicts.push(p);
          messages.push(`CONFLICT (${b === undefined ? "add/add" : "content"}): Merge conflict in ${p}`);
          if (o !== undefined) merged[p] = o;
          work[p] = joinLines(m.lines);
          continue;
        }
        result = joinLines(m.lines);
      } else {
        // Deleted on one side, changed on the other: keep the changed file and let the user decide.
        conflicts.push(p);
        const deletedIn = o === undefined ? oursLabel : theirsLabel;
        const keptIn = o === undefined ? theirsLabel : oursLabel;
        messages.push(`CONFLICT (modify/delete): ${p} deleted in ${deletedIn} and modified in ${keptIn}.`);
        if (o !== undefined) merged[p] = o;
        work[p] = (o ?? t)!;
        continue;
      }
      if (result !== undefined) {
        merged[p] = result;
        work[p] = result;
      }
    }
    return { merged, work, conflicts, messages };
  }

  /**
   * Applies a three-way merge result to the index and working tree. Refuses when local changes
   * would be overwritten. Returns the conflicting paths.
   */
  applyMerge(result: ReturnType<Repo["threeWay"]>, action: string) {
    const head = this.headTree();
    const touched = new Set(Object.keys({ ...head, ...result.work }).filter((p) => head[p] !== result.work[p] || result.conflicts.includes(p)));
    const dirty = [...this.dirtyPaths()];
    const staged = dirty.filter((p) => this.index[p] !== head[p]);
    if (staged.length)
      fail(
        `error: Your local changes to the following files would be overwritten by ${action}:\n${staged.map((p) => `\t${p}`).join("\n")}\nPlease commit your changes or stash them before you ${action}.\nAborting`,
      );
    const blocked = dirty.filter((p) => touched.has(p)).sort();
    if (blocked.length)
      fail(
        `error: Your local changes to the following files would be overwritten by ${action}:\n${blocked.map((p) => `\t${p}`).join("\n")}\nPlease commit your changes or stash them before you ${action}.\nAborting`,
      );
    const untracked = this.untracked().filter((p) => p in result.work && !(p in head));
    if (untracked.length)
      fail(
        `error: The following untracked working tree files would be overwritten by ${action}:\n${untracked.map((p) => `\t${p}`).join("\n")}\nPlease move or remove them before you ${action}.\nAborting`,
      );
    const keep: Files = {};
    for (const p of dirty) if (p in this.work) keep[p] = this.work[p];
    for (const p of this.untracked()) keep[p] = this.work[p];
    this.index = { ...result.merged };
    this.work = { ...result.work, ...keep };
    for (const p of dirty) if (p in head) this.index[p] = this.index[p] ?? head[p];
    this.conflicts = new Set(result.conflicts);
    return result.conflicts;
  }

  /** " 2 files changed, 3 insertions(+), 1 deletion(-)" plus create/delete mode lines. */
  stat(before: Files, after: Files, withModes = true) {
    let files = 0;
    let ins = 0;
    let del = 0;
    const modes: string[] = [];
    for (const p of [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()) {
      if (before[p] === after[p]) continue;
      files++;
      const s = lineStats(before[p], after[p]);
      ins += s.added;
      del += s.removed;
      if (before[p] === undefined) modes.push(` create mode 100644 ${p}`);
      else if (after[p] === undefined) modes.push(` delete mode 100644 ${p}`);
    }
    if (!files) return "";
    const parts = [` ${files} file${files === 1 ? "" : "s"} changed`];
    if (ins || !del) parts.push(` ${ins} insertion${ins === 1 ? "" : "s"}(+)`);
    if (del) parts.push(` ${del} deletion${del === 1 ? "" : "s"}(-)`);
    return [parts.join(","), ...(withModes ? modes : [])].join("\n");
  }

  /** The changes a commit made relative to its first parent, as a stable signature (for patch-id). */
  patchId(c: Commit) {
    const before = c.parents[0] ? this.commit(c.parents[0]).tree : {};
    const out: string[] = [];
    for (const p of [...new Set([...Object.keys(before), ...Object.keys(c.tree)])].sort())
      if (before[p] !== c.tree[p]) out.push(`${p}\u0000${before[p] ?? "\u0001"}\u0000${c.tree[p] ?? "\u0001"}`);
    return out.join("\u0002");
  }
}
