/**
 * Logic grid puzzles. Every clue also has a rule for the solver, which proves that the puzzle has exactly one
 * solution. A rule compares items of any categories by the row they belong to:
 *   Ann = Rust      the same row            Ann != Rust     different rows
 *   Rust < Go       an earlier row          Rust << Go      the row just before
 *   Rust ~ Go       neighbouring rows       #1 = Go         the first row
 * Alternatives are joined with "|", conditions that all hold with "&" (which binds tighter).
 */
export type Category = { id: string; label: string; items: string[] };

type Row = (assignment: number[][]) => number;
type Test = (assignment: number[][]) => boolean;

function permutations(n: number): number[][] {
  if (n === 0) return [[]];
  return permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]));
}

/** `assignment[c][r]` is the item of category c + 1 that belongs to row r. */
function readRule(rule: string, categories: Category[]): Test {
  const rowOf = (name: string): Row => {
    const n = name.trim();
    const nth = /^#(\d+)$/.exec(n);
    if (nth) {
      const r = Number(nth[1]) - 1;
      if (r < 0 || r >= categories[0].items.length) throw new Error(`no row ${n}`);
      return () => r;
    }
    const found = categories.flatMap((c, ci) => c.items.flatMap((x, xi) => (x === n ? [[ci, xi]] : [])));
    if (found.length !== 1) throw new Error(found.length ? `"${n}" is in two categories` : `unknown item "${n}"`);
    const [[c, x]] = found;
    return c === 0 ? () => x : (a) => a[c - 1].indexOf(x);
  };
  const atom = (s: string): Test => {
    const m = /^(.*?)\s*(!=|<<|<|~|=)\s*(.*)$/.exec(s.trim());
    if (!m) throw new Error(`can't read "${s.trim()}"`);
    const [a, b] = [rowOf(m[1]), rowOf(m[3])];
    switch (m[2]) {
      case "=":
        return (x) => a(x) === b(x);
      case "!=":
        return (x) => a(x) !== b(x);
      case "<":
        return (x) => a(x) < b(x);
      case "<<":
        return (x) => a(x) + 1 === b(x);
      default:
        return (x) => Math.abs(a(x) - b(x)) === 1;
    }
  };
  const any = rule.split("|").map((part) => part.split("&").map(atom));
  return (x) => any.some((all) => all.every((t) => t(x)));
}

/** All solutions (at most `limit`): for every row, the item of each further category. */
export function gridSolutions(categories: Category[], rules: string[], limit = 2): { solutions: number[][][]; errors: string[] } {
  const n = categories[0].items.length;
  const errors: string[] = [];
  if (categories.some((c) => c.items.length !== n)) errors.push("every category needs the same number of items");
  if (n > 5 && categories.length > 3) errors.push("six rows allow at most three categories");
  const tests: Test[] = [];
  rules.forEach((r, i) => {
    try {
      tests.push(readRule(r, categories));
    } catch (e) {
      errors.push(`clue ${i + 1}: ${(e as Error).message}`);
    }
  });
  if (errors.length) return { solutions: [], errors };
  const perms = permutations(n);
  // Rules that only need the categories chosen so far are tested early.
  const needs = rules.map((r) => Math.max(0, ...categories.flatMap((c, ci) => (c.items.some((x) => new RegExp(`(^|[=<~&|]\\s*)${x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s*[!=<~&|]|$)`).test(r)) ? [ci] : []))));
  const solutions: number[][][] = [];
  const go = (chosen: number[][]) => {
    if (solutions.length >= limit) return;
    if (chosen.length === categories.length - 1) {
      if (tests.every((t) => t(chosen))) solutions.push(Array.from({ length: n }, (_, r) => chosen.map((p) => p[r])));
      return;
    }
    for (const p of perms) {
      const next = [...chosen, p];
      if (tests.every((t, i) => needs[i] !== next.length || t(next))) go(next);
    }
  };
  go([]);
  return { solutions, errors };
}
