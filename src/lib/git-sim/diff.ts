/**
 * Line diffs for the Git simulator: an LCS-based diff, unified diff output with hunks,
 * and a diff3 three-way merge that writes Git-style conflict markers.
 */

/** Splits file content into lines. A trailing newline does not make an extra empty line. */
export function splitLines(text: string): string[] {
  if (text === "") return [];
  const lines = text.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

export const joinLines = (lines: string[]) => (lines.length ? `${lines.join("\n")}\n` : "");

/** Index pairs [i, j] of one longest common subsequence of `a` and `b`, in increasing order. */
export function lcsPairs(a: string[], b: string[]): [number, number][] {
  const n = a.length;
  const m = b.length;
  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const pairs: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      pairs.push([i, j]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

export type DiffLine = { op: " " | "-" | "+"; text: string; a: number; b: number };

/** The edit script turning `a` into `b`; `a`/`b` are 0-based positions in each side. */
export function diffLines(a: string[], b: string[]): DiffLine[] {
  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  for (const [pi, pj] of [...lcsPairs(a, b), [a.length, b.length] as [number, number]]) {
    while (i < pi) out.push({ op: "-", text: a[i], a: i++, b: j });
    while (j < pj) out.push({ op: "+", text: b[j], a: i, b: j++ });
    if (pi < a.length) out.push({ op: " ", text: a[i], a: i++, b: j++ });
  }
  return out;
}

/** Counts of added and removed lines between two versions of a file (undefined = absent). */
export function lineStats(before: string | undefined, after: string | undefined) {
  let added = 0;
  let removed = 0;
  for (const d of diffLines(splitLines(before ?? ""), splitLines(after ?? ""))) {
    if (d.op === "+") added++;
    else if (d.op === "-") removed++;
  }
  return { added, removed };
}

/** A `git diff` style patch for one file. Returns "" when nothing changed. */
export function unifiedDiff(path: string, before: string | undefined, after: string | undefined, context = 3): string {
  if (before === after) return "";
  const a = splitLines(before ?? "");
  const b = splitLines(after ?? "");
  const lines = diffLines(a, b);
  const head = [`diff --git a/${path} b/${path}`];
  if (before === undefined) head.push("new file mode 100644");
  if (after === undefined) head.push("deleted file mode 100644");
  head.push(before === undefined ? "--- /dev/null" : `--- a/${path}`, after === undefined ? "+++ /dev/null" : `+++ b/${path}`);

  // Group changed lines into hunks with `context` lines around them.
  const changed = lines.map((l, k) => (l.op === " " ? -1 : k)).filter((k) => k >= 0);
  const hunks: [number, number][] = [];
  for (const k of changed) {
    const start = Math.max(0, k - context);
    const end = Math.min(lines.length - 1, k + context);
    const last = hunks[hunks.length - 1];
    if (last && start <= last[1] + 1) last[1] = Math.max(last[1], end);
    else hunks.push([start, end]);
  }
  const body: string[] = [];
  for (const [s, e] of hunks) {
    const slice = lines.slice(s, e + 1);
    const aCount = slice.filter((l) => l.op !== "+").length;
    const bCount = slice.filter((l) => l.op !== "-").length;
    const aStart = aCount ? slice[0].a + 1 : slice[0].a;
    const bStart = bCount ? slice[0].b + 1 : slice[0].b;
    body.push(`@@ -${aStart}${aCount === 1 ? "" : `,${aCount}`} +${bStart}${bCount === 1 ? "" : `,${bCount}`} @@`);
    for (const l of slice) body.push(`${l.op}${l.text}`);
  }
  return [...head, ...body].join("\n");
}

const same = (x: string[], y: string[]) => x.length === y.length && x.every((v, k) => v === y[k]);

/**
 * diff3 merge of two edits of `base`. Regions changed on one side only are taken from that side;
 * regions changed differently on both sides become a conflict wrapped in Git's markers.
 */
export function merge3(base: string[], ours: string[], theirs: string[], oursLabel: string, theirsLabel: string) {
  const mo = new Map(lcsPairs(base, ours));
  const mt = new Map(lcsPairs(base, theirs));
  const result: string[] = [];
  let conflict = false;
  let i = 0;
  let o = 0;
  let t = 0;

  const resolve = (b: string[], x: string[], y: string[]) => {
    if (same(x, y)) result.push(...x);
    else if (same(b, x)) result.push(...y);
    else if (same(b, y)) result.push(...x);
    else {
      conflict = true;
      result.push(`<<<<<<< ${oursLabel}`, ...x, "=======", ...y, `>>>>>>> ${theirsLabel}`);
    }
  };

  for (;;) {
    let k = i;
    while (k < base.length && !(mo.has(k) && mt.has(k))) k++;
    if (k >= base.length) {
      resolve(base.slice(i), ours.slice(o), theirs.slice(t));
      break;
    }
    resolve(base.slice(i, k), ours.slice(o, mo.get(k)), theirs.slice(t, mt.get(k)));
    result.push(base[k]);
    i = k + 1;
    o = mo.get(k)! + 1;
    t = mt.get(k)! + 1;
  }
  return { lines: result, conflict };
}
