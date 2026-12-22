/**
 * Natural deduction, step by step. Every rule is data: patterns whose letters A, B, C, D stand for any
 * formula. An inference rule turns whole lines into a new line; a law rewrites one place inside a line, in
 * either direction. "assume" opens a subproof, which "cp" (conditional proof) or "raa" (contradiction) closes.
 */
import { parseExpr, sameExpr, tryParse, type Expr, type ExprError } from "./expr";

type Rule = { kind: "infer"; forms: { from: Expr[]; to: Expr }[] } | { kind: "law"; forms: [Expr, Expr][] } | { kind: "scope" };

const infer = (...forms: string[]): Rule => ({
  kind: "infer",
  forms: forms.map((f) => {
    const [from, to] = f.split("⊢");
    return { from: from.split(";").map((x) => parseExpr(x)), to: parseExpr(to) };
  }),
});
const law = (...forms: string[]): Rule => ({
  kind: "law",
  forms: forms.map((f) => {
    const [a, b] = f.split("≡≡");
    return [parseExpr(a), parseExpr(b)];
  }),
});

export const RULES = {
  mp: infer("A -> B; A ⊢ B"),
  mt: infer("A -> B; !B ⊢ !A", "A -> !B; B ⊢ !A", "!A -> B; !B ⊢ A", "!A -> !B; B ⊢ A"),
  hs: infer("A -> B; B -> C ⊢ A -> C"),
  ds: infer("A || B; !A ⊢ B", "A || B; !B ⊢ A", "!A || B; A ⊢ B", "A || !B; B ⊢ A"),
  simp: infer("A && B ⊢ A", "A && B ⊢ B"),
  conj: infer("A; B ⊢ A && B"),
  add: infer("A ⊢ A || B", "A ⊢ B || A"),
  cases: infer("A || B; A -> C; B -> C ⊢ C"),
  cd: infer("A || C; A -> B; C -> D ⊢ B || D"),
  res: infer("A || B; !A || C ⊢ B || C"),
  contra: infer("A; !A ⊢ false"),
  bi: infer("A -> B; B -> A ⊢ A <-> B", "A <-> B ⊢ A -> B", "A <-> B ⊢ B -> A"),
  dn: law("!!A ≡≡ A"),
  dem: law("!(A && B) ≡≡ !A || !B", "!(A || B) ≡≡ !A && !B", "!(!A && !B) ≡≡ A || B", "!(!A || !B) ≡≡ A && B"),
  cp3: law("A -> B ≡≡ !B -> !A", "!A -> B ≡≡ !B -> A", "A -> !B ≡≡ B -> !A"),
  impl: law("A -> B ≡≡ !A || B", "!A -> B ≡≡ A || B", "!(A -> B) ≡≡ A && !B"),
  comm: law("A && B ≡≡ B && A", "A || B ≡≡ B || A", "(A <-> B) ≡≡ (B <-> A)"),
  assoc: law("(A && B) && C ≡≡ A && (B && C)", "(A || B) || C ≡≡ A || (B || C)"),
  dist: law("A && (B || C) ≡≡ (A && B) || (A && C)", "A || (B && C) ≡≡ (A || B) && (A || C)"),
  exp: law("(A && B) -> C ≡≡ A -> (B -> C)"),
  idem: law("A && A ≡≡ A", "A || A ≡≡ A"),
  assume: { kind: "scope" },
  cp: { kind: "scope" },
  raa: { kind: "scope" },
} satisfies Record<string, Rule>;
export type RuleId = keyof typeof RULES;
export const RULE_IDS = Object.keys(RULES) as RuleId[];

/** A rule as the learner reads it: its forms in one line each. */
export const RULE_FORMS: Record<RuleId, string> = {
  mp: "A → B, A ⊢ B",
  mt: "A → B, ¬B ⊢ ¬A",
  hs: "A → B, B → C ⊢ A → C",
  ds: "A ∨ B, ¬A ⊢ B",
  simp: "A ∧ B ⊢ A",
  conj: "A, B ⊢ A ∧ B",
  add: "A ⊢ A ∨ B",
  cases: "A ∨ B, A → C, B → C ⊢ C",
  cd: "A ∨ C, A → B, C → D ⊢ B ∨ D",
  res: "A ∨ B, ¬A ∨ C ⊢ B ∨ C",
  contra: "A, ¬A ⊢ ⊥",
  bi: "A ↔ B ⊣⊢ A → B, B → A",
  dn: "¬¬A ≡ A",
  dem: "¬(A ∧ B) ≡ ¬A ∨ ¬B",
  cp3: "A → B ≡ ¬B → ¬A",
  impl: "A → B ≡ ¬A ∨ B",
  comm: "A ∧ B ≡ B ∧ A",
  assoc: "(A ∧ B) ∧ C ≡ A ∧ (B ∧ C)",
  dist: "A ∧ (B ∨ C) ≡ (A ∧ B) ∨ (A ∧ C)",
  exp: "(A ∧ B) → C ≡ A → (B → C)",
  idem: "A ∧ A ≡ A",
  assume: "[A …",
  cp: "[A … B] ⊢ A → B",
  raa: "[A … ⊥] ⊢ ¬A",
};

type Bindings = Record<string, Expr>;

function match(pattern: Expr, e: Expr, b: Bindings): Bindings | null {
  if (pattern.t === "var") {
    if (Object.hasOwn(b, pattern.name)) return sameExpr(b[pattern.name], e) ? b : null;
    return { ...b, [pattern.name]: e };
  }
  if (pattern.t === "const") return e.t === "const" && e.v === pattern.v ? b : null;
  if (pattern.t === "not") return e.t === "not" ? match(pattern.a, e.a, b) : null;
  if (pattern.t === "bin" && e.t === "bin" && e.op === pattern.op) {
    const left = match(pattern.a, e.a, b);
    return left && match(pattern.b, e.b, left);
  }
  return null;
}

function permutations<T>(xs: T[]): T[][] {
  if (xs.length < 2) return [xs];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
}

/** One use of a law somewhere inside `from` gives `to`. */
function rewrites(forms: [Expr, Expr][], from: Expr, to: Expr): boolean {
  for (const [a, b] of forms)
    for (const [l, r] of [[a, b], [b, a]]) {
      const m = match(l, from, {});
      if (m && match(r, to, m)) return true;
    }
  if (from.t === "not" && to.t === "not") return rewrites(forms, from.a, to.a);
  if (from.t === "bin" && to.t === "bin" && from.op === to.op) {
    if (sameExpr(from.a, to.a)) return rewrites(forms, from.b, to.b);
    if (sameExpr(from.b, to.b)) return rewrites(forms, from.a, to.a);
  }
  return false;
}

export type ProofStep = { f: string; rule: string; refs: number[] };
export type StepProblem = "parse" | "rule" | "refs" | "scope" | "count" | "follow" | "noAssumption" | "conclusion" | "contradiction";
export type ProofLine = {
  n: number;
  /** How many assumptions are open on this line. */
  depth: number;
  expr: Expr | null;
  problem?: StepProblem;
  /** For "count": how many lines the rule needs. For "parse": see `error`. */
  needs?: number;
  error?: ExprError;
};
export type ProofRun = { lines: ProofLine[]; valid: boolean; done: boolean; open: number };

export function refCount(rule: string): number {
  const r: Rule | undefined = (RULES as Record<string, Rule>)[rule];
  if (!r || r.kind === "scope") return 0;
  return r.kind === "law" ? 1 : Math.max(...r.forms.map((f) => f.from.length));
}

/** Checks every step. Premises are lines 1…n; the steps follow. */
export function checkProof(premises: string[], goal: string, steps: ProofStep[], allowed?: readonly string[]): ProofRun {
  const lines: ProofLine[] = premises.map((p, i) => ({ n: i + 1, depth: 0, expr: parseExpr(p) }));
  /** The scope of each line: the numbers of the assumptions it depends on. */
  const scopes: number[][] = premises.map(() => []);
  let scope: number[] = [];
  const visible = (n: number) => scopes[n - 1].every((s) => scope.includes(s));

  for (const step of steps) {
    const n = lines.length + 1;
    const parsed = tryParse(step.f);
    const line: ProofLine = { n, depth: scope.length, expr: parsed.expr };
    const rule: Rule | undefined = Object.hasOwn(RULES, step.rule) && (!allowed || allowed.includes(step.rule)) ? (RULES as Record<string, Rule>)[step.rule] : undefined;
    const e = parsed.expr;
    if (!e) {
      line.problem = "parse";
      line.error = parsed.error;
    } else if (!rule) line.problem = "rule";
    else if (step.rule === "assume") {
      scope = [...scope, n];
      line.depth = scope.length;
    } else if (rule.kind === "scope") {
      const start = scope.at(-1);
      if (start === undefined) line.problem = "noAssumption";
      else {
        const assumed = lines[start - 1].expr;
        const last = lines[n - 2].expr;
        const lastHere = scopes[n - 2].length === scope.length;
        if (!assumed || !last || !lastHere) line.problem = "conclusion";
        else if (step.rule === "cp") {
          if (!(e.t === "bin" && e.op === "imp" && sameExpr(e.a, assumed) && sameExpr(e.b, last))) line.problem = "conclusion";
        } else {
          const absurd =
            (last.t === "const" && !last.v) ||
            (last.t === "bin" && last.op === "and" && ((last.b.t === "not" && sameExpr(last.b.a, last.a)) || (last.a.t === "not" && sameExpr(last.a.a, last.b))));
          const denies = (e.t === "not" && sameExpr(e.a, assumed)) || (assumed.t === "not" && sameExpr(assumed.a, e));
          if (!absurd) line.problem = "contradiction";
          else if (!denies) line.problem = "conclusion";
        }
      }
      // The subproof closes only when the step is right, so the learner can correct it.
      if (!line.problem) {
        scope = scope.slice(0, -1);
        line.depth = scope.length;
      }
    } else {
      const counts = rule.kind === "law" ? [1] : [...new Set(rule.forms.map((f) => f.from.length))];
      if (step.refs.some((r) => !Number.isInteger(r) || r < 1 || r >= n)) line.problem = "refs";
      else if (step.refs.some((r) => !visible(r))) line.problem = "scope";
      else if (!counts.includes(step.refs.length)) {
        line.problem = "count";
        line.needs = counts[0];
      } else {
        const cited = step.refs.map((r) => lines[r - 1].expr);
        const ok =
          cited.every((c): c is Expr => !!c) &&
          (rule.kind === "law"
            ? rewrites(rule.forms, cited[0], e)
            : rule.forms.some(
                (form) =>
                  form.from.length === cited.length &&
                  permutations(cited).some((order) => {
                    let b: Bindings | null = {};
                    for (let i = 0; b && i < order.length; i++) b = match(form.from[i], order[i], b);
                    return !!b && !!match(form.to, e, b);
                  }),
              ));
        if (!ok) line.problem = "follow";
      }
    }
    lines.push(line);
    scopes.push(scope);
  }
  const valid = lines.every((l) => !l.problem);
  const target = parseExpr(goal);
  const last = lines.at(-1);
  return { lines, valid, open: scope.length, done: valid && steps.length > 0 && scope.length === 0 && !!last?.expr && sameExpr(last.expr, target) };
}
