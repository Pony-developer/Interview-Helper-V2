/**
 * Checks a learner's answers to a "logic" practice. Runs in the browser and in tests; the server only compares
 * the output ("[x] section.item" per graded item) with the expected one, like other checklist practices.
 */
import { boolDomains, checkTypes, classify, connectives, difference, evaluate, ExprError, hasQuantifiers, assignments, parseExpr, type Env, type Expr, type Value } from "./expr";
import { checkProof, type ProofStep } from "./proof";
import { assignDomains, assignSolutions, blanksOf, formulaDomains, itemIds, tableVars, type Blank, type ItemOf, type LogicSpec, type Section } from "./spec";
import { holds, makeWorld, signatureOf, worldDifference, type Facts, type World } from "./world";

/**
 * What the learner has answered, per section id and item id:
 *   truth-table: (boolean | null)[] per column, the class as a string; formula, answer, table: the text
 *   assign: values by name; proof: ProofStep[]; world: Facts; venn: region numbers; grid: marks by "category:item"
 *   order: line indexes; choice: option indexes; sort: { group }; match: the chosen partner
 *   bisect: { tests, answer }; probe: { tests, answer }
 */
export type LogicAnswers = Record<string, Record<string, unknown>>;
export type ItemResult = { id: string; ok: boolean };
export type LogicRun = { sections: { id: string; results: ItemResult[] }[]; output: string; passed: boolean; correct: number; total: number };

const str = (v: unknown) => (typeof v === "string" ? v : "");

/** The right values of a truth-table column, row by row. */
export function columnValues(formula: string, vars: string[]): boolean[] {
  const e = parseExpr(formula);
  return assignments(boolDomains(vars)).map((env) => evaluate(e, env) === true);
}

export type FormulaVerdict =
  | { ok: true }
  | { ok: false; problem: "empty" }
  | { ok: false; problem: "error"; error: ExprError }
  | { ok: false; problem: "long"; used: number }
  | { ok: false; problem: "banned"; op: string }
  | { ok: false; problem: "differs"; env: Env; yours: boolean }
  | { ok: false; problem: "worldDiffers"; world: World; yours: boolean };

/** Whether a condition means the same as the key; if not, why, with a case in which they differ. */
export function judgeFormula(it: ItemOf<"formula">, source: string): FormulaVerdict {
  if (!source.trim()) return { ok: false, problem: "empty" };
  try {
    const yours = parseExpr(source);
    const answer = parseExpr(it.answer);
    if (hasQuantifiers(answer)) {
      const known = signatureOf(answer);
      for (const [name, arity] of Object.entries(signatureOf(yours))) {
        if (!Object.hasOwn(known, name)) throw new ExprError("unknownPred", name);
        if (known[name] !== arity) throw new ExprError("arity", name);
      }
      const world = worldDifference(answer, yours);
      if (world) return { ok: false, problem: "worldDiffers", world, yours: holds(yours, world) };
    } else {
      if (hasQuantifiers(yours)) throw new ExprError("quantifier");
      const domains = formulaDomains(it);
      checkTypes(yours, domains);
      const env = difference(answer, yours, domains);
      if (env) return { ok: false, problem: "differs", env, yours: evaluate(yours, env) === true };
    }
    const used = connectives(yours);
    const banned = it.ban?.find((b) => used.includes(b));
    if (banned) return { ok: false, problem: "banned", op: banned };
    if (it.max !== undefined && used.length > it.max) return { ok: false, problem: "long", used: used.length };
    return { ok: true };
  } catch (e) {
    if (e instanceof ExprError) return { ok: false, problem: "error", error: e };
    throw e;
  }
}

/** The learner's values of an "assign" item; null while some are missing or out of range. */
export function readValues(it: ItemOf<"assign">, value: unknown): Env | null {
  const given = (value ?? {}) as Record<string, unknown>;
  const out: Record<string, Value> = {};
  for (const [name, d] of Object.entries(assignDomains(it))) {
    const v = given[name];
    if (d === "bool" ? typeof v !== "boolean" : typeof v !== "number" || !Number.isInteger(v) || v < d[0] || v > d[1]) return null;
    out[name] = v as Value;
  }
  return out;
}

export function worldOf(it: ItemOf<"world">, value: unknown): World {
  return makeWorld(it.objects, Object.keys(it.props ?? {}), Object.keys(it.rels ?? {}), (value as Facts | undefined) ?? it.init ?? {});
}

/** The regions of a Venn diagram: bit i of the number says whether the region is inside set i. */
export function vennRegions(sets: string[], expr: string | Expr): number[] {
  const e = typeof expr === "string" ? parseExpr(expr) : expr;
  return Array.from({ length: 2 ** sets.length }, (_, r) => r).filter((r) => evaluate(e, Object.fromEntries(sets.map((s, i) => [s, ((r >> i) & 1) === 1]))));
}

/** Typed table cells and short answers: case, spacing and the look of the minus sign don't matter. */
export function sameAnswer(value: string, answers: readonly string[]): boolean {
  const clean = (s: string) =>
    s
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[−–—]/g, "-")
      .replace(/[‘’]/g, "'")
      .replace(/\s*([,()[\]{}=<>+*/%:-])\s*/g, "$1")
      .replace(/\s+/g, " ")
      .replace(/^[.\s]+$|\.$/g, "")
      .trim();
  const v = clean(value);
  return v !== "" && answers.some((a) => clean(a) === v || (isNumber(a) && isNumber(v) && Number(a) === Number(v)));
}
const isNumber = (s: string) => /^\s*-?\d+(\.\d+)?\s*$/.test(s);

/** Reads "1 000 000", "1,000,000", "2.5 million", "3e6", "40%" as a number. */
export function readNumber(s: string): number | null {
  const m = /^(-?\d[\d\s,_]*(?:\.\d+)?(?:e[+-]?\d+)?|-?\.\d+)\s*(%|k|thousand|m|mln|million|b|bn|billion|t|trillion)?$/i.exec(s.replace(/−/g, "-").trim());
  if (!m) return null;
  const unit = (m[2] ?? "").toLowerCase();
  const factor = /^(k|th)/.test(unit) ? 1e3 : /^m/.test(unit) ? 1e6 : /^b/.test(unit) ? 1e9 : /^t/.test(unit) ? 1e12 : 1;
  const n = Number(m[1].replace(/[\s,_]/g, ""));
  return Number.isFinite(n) ? n * factor : null;
}

export function answerOk(it: ItemOf<"answer">, value: string): boolean {
  if (it.range) {
    const n = readNumber(value);
    return n !== null && n >= it.range[0] && n <= it.range[1];
  }
  return sameAnswer(value, it.answers ?? []);
}

export function orderOk(it: ItemOf<"order">, value: unknown): boolean {
  if (!Array.isArray(value) || value.length !== it.lines.length) return false;
  const all = [...it.lines, ...(it.extra ?? [])];
  if (!it.before) return value.every((v, i) => all[v as number] === it.lines[i]);
  const at = it.lines.map((_, i) => value.indexOf(i));
  return at.every((p) => p >= 0) && it.before.every(([a, b]) => at[a - 1] < at[b - 1]);
}

export type BisectState = { lo: number; hi: number; answers: { at: number; bad: boolean }[] };
/**
 * Replays the tests of a "bisect" item. Every answer is the unlucky one: it leaves the larger part of the
 * candidates, so only a strategy that halves them finds the culprit within the budget.
 */
export function replayBisect(total: number, tests: readonly number[]): BisectState {
  let [lo, hi] = [1, total];
  const answers = tests.map((at) => {
    let bad: boolean;
    if (at < lo) bad = false;
    else if (at >= hi) bad = true;
    else bad = at - lo + 1 > hi - at;
    if (bad) hi = Math.min(hi, at);
    else lo = Math.max(lo, at + 1);
    return { at, bad };
  });
  return { lo, hi, answers };
}

export type Trial = { tests?: number[][]; answer?: number | null };
export function probeFits(it: ItemOf<"probe">, test: number[]): boolean {
  return evaluate(parseExpr(it.rule), Object.fromEntries(it.vars.map((v, i) => [v, test[i]]))) === true;
}

const blankOk = (b: Blank, value: unknown) => (b.options ? str(value) === b.answers[0] : sameAnswer(str(value), b.answers));

/** The marks of a grid row: the item chosen (✓) in each further category, or -1. */
export function gridRow(section: Extract<Section, { kind: "grid" }>, value: unknown): number[] {
  const marks = (value ?? {}) as Record<string, string>;
  return section.categories.slice(1).map((c) => {
    const yes = c.items.flatMap((_, i) => (marks[`${c.id}:${i}`] === "o" ? [i] : []));
    return yes.length === 1 ? yes[0] : -1;
  });
}

function checkSection(section: Section, a: Record<string, unknown>): ItemResult[] {
  switch (section.kind) {
    case "truth-table":
      return section.items.flatMap((it) => {
        const vars = tableVars(it);
        const last = it.columns[it.columns.length - 1];
        return [
          ...it.columns.map((c, i) => {
            const v = a[`${it.id}-c${i + 1}`];
            return { id: `${it.id}-c${i + 1}`, ok: Array.isArray(v) && columnValues(c, vars).every((x, r) => v[r] === x) };
          }),
          ...(it.classify ? [{ id: `${it.id}-class`, ok: a[`${it.id}-class`] === classify(parseExpr(last), boolDomains(vars)) }] : []),
        ];
      });
    case "formula":
      return section.items.map((it) => ({ id: it.id, ok: judgeFormula(it, str(a[it.id])).ok }));
    case "assign":
      return section.items.map((it) => {
        const env = readValues(it, a[it.id]);
        return { id: it.id, ok: !!env && it.rules.every((r) => evaluate(parseExpr(r.f), env)) };
      });
    case "proof":
      return section.items.map((it) => ({ id: it.id, ok: Array.isArray(a[it.id]) && checkProof(it.premises, it.goal, a[it.id] as ProofStep[], it.rules).done }));
    case "world":
      return section.items.map((it) => {
        const w = worldOf(it, a[it.id]);
        const start = worldOf(it, undefined);
        // Locked facts are as they were at the start.
        const kept = (it.locked ?? []).every((n) => JSON.stringify(w.props[n] ?? w.rels[n]) === JSON.stringify(start.props[n] ?? start.rels[n]));
        return { id: it.id, ok: kept && it.statements.every((s) => holds(parseExpr(s.f), w) === s.want) };
      });
    case "venn":
      return section.items.map((it) => ({ id: it.id, ok: Array.isArray(a[it.id]) && [...(a[it.id] as number[])].sort((x, y) => x - y).join() === vennRegions(it.sets, it.expr).join() }));
    case "grid":
      return section.categories[0].items.map((_, r) => ({ id: `row-${r + 1}`, ok: gridRow(section, a[`row-${r + 1}`]).join() === section.solution[r].join() }));
    case "order":
      return section.items.map((it) => ({ id: it.id, ok: orderOk(it, a[it.id]) }));
    case "table":
      return blanksOf(section.cells).map((b) => ({ id: b.id, ok: blankOk(b, a[b.id]) }));
    case "answer":
      return section.items.map((it) => ({ id: it.id, ok: answerOk(it, str(a[it.id])) }));
    case "choice":
      return section.items.map((it) => ({ id: it.id, ok: Array.isArray(a[it.id]) && [...(a[it.id] as number[])].sort().join() === [it.answer].flat().sort().join() }));
    case "sort":
      return section.items.map((it) => ({ id: it.id, ok: (a[it.id] as { group?: string } | undefined)?.group === it.group }));
    case "match":
      return section.pairs.map((p) => ({ id: p.id, ok: a[p.id] === p.right }));
    case "bisect":
      return section.items.map((it) => {
        const v = (a[it.id] ?? {}) as { tests?: number[]; answer?: number };
        const tests = Array.isArray(v.tests) ? v.tests : [];
        const { lo, hi } = replayBisect(it.total, tests);
        return { id: it.id, ok: tests.length <= it.budget && lo === hi && v.answer === lo };
      });
    case "probe":
      return section.items.map((it) => {
        const v = (a[it.id] ?? {}) as Trial;
        const no = (v.tests ?? []).filter((x) => !probeFits(it, x)).length;
        return { id: it.id, ok: v.answer === it.answer && no >= (it.minNo ?? 1) };
      });
  }
}

export function checkLogic(spec: LogicSpec, answers: LogicAnswers): LogicRun {
  const sections = spec.sections.map((s) => ({ id: s.id, results: checkSection(s, answers[s.id] ?? {}) }));
  const all = sections.flatMap((s) => s.results.map((r) => ({ ok: r.ok, key: `${s.id}.${r.id}` })));
  const correct = all.filter((r) => r.ok).length;
  return { sections, output: all.map((r) => `[${r.ok ? "x" : " "}] ${r.key}`).join("\n"), passed: correct === all.length, correct, total: all.length };
}

/** What a fully correct answer prints: the `expectedOutput` of a logic practice. */
export function passingLogicOutput(spec: LogicSpec): string {
  return spec.sections.flatMap((s) => itemIds(s).map((id) => `[x] ${s.id}.${id}`)).join("\n");
}

/** Answers that pass, worked out from the exercise: used by tests, so every exercise is known to be solvable. */
export function solveLogic(spec: LogicSpec): LogicAnswers {
  const out: LogicAnswers = {};
  for (const s of spec.sections) {
    const a: Record<string, unknown> = {};
    switch (s.kind) {
      case "truth-table":
        for (const it of s.items) {
          const vars = tableVars(it);
          it.columns.forEach((c, i) => (a[`${it.id}-c${i + 1}`] = columnValues(c, vars)));
          if (it.classify) a[`${it.id}-class`] = classify(parseExpr(it.columns[it.columns.length - 1]), boolDomains(vars));
        }
        break;
      case "formula":
        for (const it of s.items) a[it.id] = it.answer;
        break;
      case "assign":
        for (const it of s.items) a[it.id] = assignSolutions(it)[0];
        break;
      case "proof":
      case "world":
        for (const it of s.items) a[it.id] = it.solution;
        break;
      case "venn":
        for (const it of s.items) a[it.id] = vennRegions(it.sets, it.expr);
        break;
      case "grid":
        s.solution.forEach((row, r) => (a[`row-${r + 1}`] = Object.fromEntries(row.map((x, c) => [`${s.categories[c + 1].id}:${x}`, "o"]))));
        break;
      case "order":
        for (const it of s.items) a[it.id] = it.lines.map((_, i) => i);
        break;
      case "table":
        for (const b of blanksOf(s.cells)) a[b.id] = b.answers[0];
        break;
      case "answer":
        for (const it of s.items) a[it.id] = it.answers?.[0] ?? String((it.range![0] + it.range![1]) / 2);
        break;
      case "choice":
        for (const it of s.items) a[it.id] = [it.answer].flat();
        break;
      case "sort":
        for (const it of s.items) a[it.id] = { group: it.group };
        break;
      case "match":
        for (const p of s.pairs) a[p.id] = p.right;
        break;
      case "bisect":
        for (const it of s.items) {
          const tests: number[] = [];
          for (;;) {
            const { lo, hi } = replayBisect(it.total, tests);
            if (lo === hi) {
              a[it.id] = { tests, answer: lo };
              break;
            }
            tests.push(Math.floor((lo + hi) / 2));
          }
        }
        break;
      case "probe":
        for (const it of s.items) {
          // Values around the example that fits are enough to find tests that don't.
          const near = Object.fromEntries(it.vars.map((v, i): [string, [number, number]] => [v, [Math.max(it.range[0], it.first[i] - 6), Math.min(it.range[1], it.first[i] + 6)]]));
          const all = assignments(near).map((env) => it.vars.map((v) => env[v] as number));
          a[it.id] = { tests: all.filter((x) => !probeFits(it, x)).slice(0, it.minNo ?? 1), answer: it.answer };
        }
    }
    out[s.id] = a;
  }
  return out;
}

