/**
 * The graded state of a simulated repository. A Git practice passes when the learner's repository
 * prints the same snapshot as the reference solution's.
 *
 * Commit ids depend on when each command ran, so the snapshot never shows them. Commits are
 * numbered canonically instead: by generation (distance from the root), then by message, changed
 * files and parents. Two solutions that build the same history in a different order (say, commit
 * on `feature` first and on `main` second) print the same snapshot.
 */
import { isIgnored, statusText } from "./commands";
import { firstLine, type Commit, type Repo } from "./repo";

function changes(repo: Repo, c: Commit) {
  const before = c.parents[0] ? repo.commit(c.parents[0]).tree : {};
  const out: string[] = [];
  for (const p of [...new Set([...Object.keys(before), ...Object.keys(c.tree)])].sort()) {
    if (before[p] === c.tree[p]) continue;
    out.push(`${before[p] === undefined ? "+" : c.tree[p] === undefined ? "-" : "~"}${p}`);
  }
  return out.join(" ");
}

/** Canonical numbers (#1, #2…) for every commit reachable from a ref. */
export function canonicalNumbers(repo: Repo): Map<string, number> {
  const reachable = repo.ancestors(repo.allTips());
  const gen = new Map<string, number>();
  const generation = (id: string): number => {
    const known = gen.get(id);
    if (known !== undefined) return known;
    const c = repo.commit(id);
    const g = c.parents.length ? 1 + Math.max(...c.parents.map(generation)) : 1;
    gen.set(id, g);
    return g;
  };
  const ids = [...reachable].sort((a, b) => repo.commit(a).seq - repo.commit(b).seq);
  for (const id of ids) generation(id);

  const numbers = new Map<string, number>();
  const byGen = new Map<number, string[]>();
  for (const id of ids) byGen.set(gen.get(id)!, [...(byGen.get(gen.get(id)!) ?? []), id]);
  let next = 1;
  for (const g of [...byGen.keys()].sort((a, b) => a - b)) {
    const key = (id: string) => {
      const c = repo.commit(id);
      return [c.message, changes(repo, c), c.parents.map((p) => String(numbers.get(p)).padStart(6, "0")).join(",")].join("\u0000");
    };
    const level = byGen.get(g)!.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
    for (const id of level) numbers.set(id, next++);
  }
  return numbers;
}

export function snapshot(repo: Repo): string {
  const lines: string[] = [];
  if (!repo.initialized) {
    lines.push("not a git repository");
    lines.push("files:");
    for (const p of Object.keys(repo.work).sort()) lines.push(`  ${p} = ${JSON.stringify(repo.work[p])}`);
    return lines.join("\n");
  }
  const num = canonicalNumbers(repo);
  const ref = (id: string | null | undefined) => (id ? `#${num.get(id)}` : "(none)");
  const headId = repo.headId();
  const branch = repo.currentBranch();
  lines.push(`HEAD: ${branch ? `${branch}${headId ? "" : " (no commits yet)"}` : `detached at ${ref(headId)}`}`);

  if (repo.branches.size) {
    lines.push("branches:");
    for (const name of [...repo.branches.keys()].sort()) {
      const up = repo.upstream.get(name);
      lines.push(`  ${name} -> ${ref(repo.branches.get(name))}${up ? ` (tracks ${up.remote}/${up.branch})` : ""}`);
    }
  }
  if (repo.tags.size) {
    lines.push("tags:");
    for (const name of [...repo.tags.keys()].sort()) {
      const t = repo.tags.get(name)!;
      lines.push(`  ${name} -> ${ref(t.target)}${t.annotated ? ` (annotated: ${JSON.stringify(firstLine(t.annotated.message))})` : ""}`);
    }
  }
  if (repo.remotes.size) {
    for (const [name, url] of [...repo.remotes].sort()) {
      const server = repo.servers.get(url);
      lines.push(`remote ${name}:`);
      for (const b of [...(server?.branches.keys() ?? [])].sort()) lines.push(`  ${b} -> ${ref(server!.branches.get(b))}`);
      const tags = [...(server?.tags.keys() ?? [])].sort();
      if (tags.length) lines.push(`  tags: ${tags.join(", ")}`);
      const tracking = [...repo.tracking.keys()].filter((t) => t.startsWith(`${name}/`)).sort();
      for (const t of tracking) lines.push(`  ${t} -> ${ref(repo.tracking.get(t))}`);
    }
  }

  const commits = [...num.entries()].sort((a, b) => b[1] - a[1]);
  if (commits.length) {
    lines.push("commits:");
    for (const [id, n] of commits) {
      const c = repo.commit(id);
      const parents = c.parents.length ? `  <- ${c.parents.map((p) => ref(p)).join(", ")}` : "";
      const changed = changes(repo, c);
      lines.push(`  #${n} ${JSON.stringify(c.message)}${parents}${changed ? `  [${changed}]` : ""}`);
    }
  }

  if (repo.op) {
    lines.push(`in progress: ${repo.op.kind}${repo.conflicts.size ? ` (conflicts: ${[...repo.conflicts].sort().join(", ")})` : ""}`);
  }
  if (repo.stash.length) lines.push(`stash: ${repo.stash.length} ${repo.stash.length === 1 ? "entry" : "entries"}`);

  const status = statusText(repo, { short: true });
  lines.push(status ? "working tree:" : "working tree: clean");
  if (status) for (const l of status.split("\n")) lines.push(`  ${l}`);

  const head = repo.headTree();
  const files = Object.keys(head).sort();
  if (files.length) {
    lines.push("files at HEAD:");
    for (const p of files) lines.push(`  ${p} = ${JSON.stringify(head[p])}`);
  }
  const ignored = repo.untracked().filter((p) => isIgnored(repo, p));
  if (ignored.length) lines.push(`ignored: ${ignored.join(", ")}`);
  return lines.join("\n");
}
