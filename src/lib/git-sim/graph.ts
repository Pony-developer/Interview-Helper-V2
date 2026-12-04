/**
 * Lane layout of a commit graph, shared by the SVG view and the ASCII `git log --graph`.
 * Commits come newest first (children before parents); each gets a lane, and edges connect a row
 * to the next one, so the drawing is a stack of simple row-to-row segments.
 */

export type GraphInput = { id: string; parents: string[] };

export type GraphRow = {
  id: string;
  lane: number;
  /** Lanes active when this row is drawn (index → id expected there). */
  before: (string | null)[];
  /** Lanes active after this row. */
  after: (string | null)[];
  /** Lanes (other than `lane`) that end in this commit: a branch joining back. */
  joining: number[];
  /** Lanes opened for this commit's second and later parents. */
  opened: number[];
  /** Segments from this row to the next one: lane at this row → lane at the next row. */
  edges: { from: number; to: number; lane: number }[];
};

export function layoutGraph(commits: GraphInput[]): { rows: GraphRow[]; width: number } {
  const visible = new Set(commits.map((c) => c.id));
  const lanes: (string | null)[] = [];
  const rows: GraphRow[] = [];
  let width = 1;

  for (const c of commits) {
    let lane = lanes.indexOf(c.id);
    if (lane === -1) {
      lane = lanes.indexOf(null);
      if (lane === -1) {
        lane = lanes.length;
        lanes.push(null);
      }
    }
    const before = lanes.slice();
    before[lane] = c.id;
    const joining: number[] = [];
    lanes.forEach((x, i) => {
      if (x === c.id && i !== lane) joining.push(i);
    });
    for (const i of joining) lanes[i] = null;

    const parents = c.parents.filter((p) => visible.has(p));
    lanes[lane] = parents[0] ?? null;
    const parentLanes: number[] = parents.length ? [lane] : [];
    const opened: number[] = [];
    for (const p of parents.slice(1)) {
      let j = lanes.indexOf(p);
      if (j === -1) {
        j = lanes.indexOf(null);
        if (j === -1) {
          j = lanes.length;
          lanes.push(null);
        }
        lanes[j] = p;
        opened.push(j);
      }
      parentLanes.push(j);
    }
    while (lanes.length && lanes[lanes.length - 1] === null) lanes.pop();
    width = Math.max(width, before.length, lanes.length);
    rows.push({ id: c.id, lane, before, after: lanes.slice(), joining, opened, edges: [] });
    rows[rows.length - 1].edges = parentLanes.map((to) => ({ from: lane, to, lane: to }));
    for (let i = 0; i < lanes.length; i++) {
      if (lanes[i] && i !== lane && before[i] === lanes[i] && !parentLanes.includes(i)) rows[rows.length - 1].edges.push({ from: i, to: i, lane: i });
    }
  }

  // An edge ends where its id is drawn on the next row: a lane that joins there bends into the node.
  for (let r = 0; r < rows.length - 1; r++) {
    const next = rows[r + 1];
    for (const e of rows[r].edges) {
      if (rows[r].after[e.to] === next.id) e.to = next.lane;
    }
  }
  return { rows, width };
}

/**
 * `git log --graph` in ASCII. `lines(id)` gives the text of one commit (first line next to the "*",
 * the rest indented under it). The drawing approximates Git's: "|\" where a merge opens a lane,
 * "|/" where a branch joins back.
 */
export function asciiGraph(commits: GraphInput[], lines: (id: string) => string[]): string[] {
  const { rows } = layoutGraph(commits);
  const out: string[] = [];
  const bars = (lanes: (string | null)[], skip: number[] = []) =>
    lanes.map((x, i) => (x && !skip.includes(i) ? "|" : " ")).join(" ");

  rows.forEach((row) => {
    if (row.joining.length) {
      const cells = row.before.map((x, i) => (x && !row.joining.includes(i) ? "|" : " "));
      const line: string[] = [];
      cells.forEach((cell, i) => {
        line[2 * i] = cell;
        if (i > 0) line[2 * i - 1] = row.joining.includes(i) ? "/" : " ";
      });
      out.push(line.join("").trimEnd());
    }
    const text = lines(row.id);
    const nodeCells = row.before.map((x, i) => (i === row.lane ? "*" : x && !row.joining.includes(i) ? "|" : " ")).join(" ");
    out.push(`${nodeCells.trimEnd()} ${text[0] ?? ""}`.trimEnd());
    if (row.opened.length) {
      const line: string[] = [];
      for (let i = 0; i < row.after.length; i++) {
        const opened = row.opened.includes(i);
        line[2 * i] = opened ? " " : row.after[i] ? "|" : " ";
        if (i > 0) line[2 * i - 1] = opened ? "\\" : " ";
      }
      out.push(line.join("").trimEnd());
    }
    const prefix = bars(row.after).trimEnd();
    for (const extra of text.slice(1)) out.push(`${prefix}${prefix && extra ? " " : ""}${extra}`.trimEnd());
  });
  return out;
}
