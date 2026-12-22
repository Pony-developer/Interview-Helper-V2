/**
 * The formula language of "logic" practices and the logic playground: propositional logic, comparisons of
 * integers and quantifiers over a finite world, written the way programmers write conditions.
 *
 *   not  ! ~ ¬ not            and  && & ∧ and        or  || | ∨ or        xor  ^ ⊕ xor
 *   if…then  -> => → implies  iff  <-> <=> ↔ iff     compare  == != < <= > >=     arithmetic  + - * / %
 *   all x: admin(x) -> mfa(x)         some x: all y: reviews(x, y)
 *
 * From loosest to tightest: quantifiers, iff, implies (right to left), or, xor, and, comparisons, + -, * / %, not.
 */
export type BinOp = "iff" | "imp" | "or" | "xor" | "and" | "eq" | "ne" | "lt" | "le" | "gt" | "ge" | "add" | "sub" | "mul" | "div" | "mod";
export type Expr =
  | { t: "const"; v: boolean }
  | { t: "num"; v: number }
  | { t: "var"; name: string }
  | { t: "pred"; name: string; args: string[] }
  | { t: "not"; a: Expr }
  | { t: "neg"; a: Expr }
  | { t: "bin"; op: BinOp; a: Expr; b: Expr }
  | { t: "quant"; q: "all" | "some"; v: string; body: Expr };

/** What is wrong with a formula; the interface has a message for every code (course.logic.errors). */
export type ExprErrorCode = "empty" | "char" | "unexpected" | "end" | "unclosed" | "needBool" | "needNumber" | "mixed" | "unknownName" | "unknownPred" | "arity" | "quantifier" | "tooBig";
export class ExprError extends Error {
  constructor(
    readonly code: ExprErrorCode,
    readonly what = "",
  ) {
    super(what ? `${code}: ${what}` : code);
  }
}

// ── Reading ─────────────────────────────────────────────────────────────────

const SYMBOLS: [string, string][] = [
  ["<->", "iff"], ["<=>", "iff"], ["↔", "iff"], ["⇔", "iff"], ["≡", "iff"],
  ["===", "eq"], ["!==", "ne"], ["->", "imp"], ["=>", "imp"], ["→", "imp"], ["⇒", "imp"],
  ["||", "or"], ["&&", "and"], ["==", "eq"], ["!=", "ne"], ["<=", "le"], [">=", "ge"], ["≤", "le"], ["≥", "ge"], ["≠", "ne"],
  ["|", "or"], ["∨", "or"], ["&", "and"], ["∧", "and"], ["^", "xor"], ["⊕", "xor"], ["!", "not"], ["~", "not"], ["¬", "not"],
  ["=", "eq"], ["<", "lt"], [">", "gt"], ["+", "add"], ["-", "sub"], ["−", "sub"], ["*", "mul"], ["/", "div"], ["%", "mod"],
  ["∀", "all"], ["∃", "some"], ["⊤", "true"], ["⊥", "false"], ["(", "("], [")", ")"], [",", ","], [":", ":"],
];
const WORDS: Record<string, string> = {
  not: "not", and: "and", or: "or", xor: "xor", implies: "imp", iff: "iff", all: "all", every: "all", forall: "all", some: "some", exists: "some", true: "true", false: "false",
};
type Token = { k: string; text: string };

function lex(source: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < source.length) {
    if (/\s/.test(source[i])) {
      i++;
      continue;
    }
    const word = /^[A-Za-z_][\w]*(?:\.[A-Za-z_]\w*)*/.exec(source.slice(i));
    if (word) {
      const k = Object.hasOwn(WORDS, word[0].toLowerCase()) && !/^[A-Z]$/.test(word[0]) ? WORDS[word[0].toLowerCase()] : "id";
      out.push({ k, text: word[0] });
      i += word[0].length;
      continue;
    }
    const num = /^\d+(?:\.\d+)?/.exec(source.slice(i));
    if (num) {
      out.push({ k: "num", text: num[0] });
      i += num[0].length;
      continue;
    }
    const sym = SYMBOLS.find(([s]) => source.startsWith(s, i));
    if (!sym) throw new ExprError("char", source[i]);
    out.push({ k: sym[1], text: sym[0] });
    i += sym[0].length;
  }
  return out;
}

const LEVELS: { ops: BinOp[]; right?: boolean }[] = [
  { ops: ["iff"] },
  { ops: ["imp"], right: true },
  { ops: ["or"] },
  { ops: ["xor"] },
  { ops: ["and"] },
  { ops: ["eq", "ne"] },
  { ops: ["lt", "le", "gt", "ge"] },
  { ops: ["add", "sub"] },
  { ops: ["mul", "div", "mod"] },
];
const levelOf = (op: BinOp) => LEVELS.findIndex((l) => l.ops.includes(op));

/** Reads a formula; throws ExprError. */
export function parseExpr(source: string): Expr {
  if (source.length > 600) throw new ExprError("tooBig");
  const tokens = lex(source);
  if (tokens.length === 0) throw new ExprError("empty");
  let i = 0;
  const peek = () => tokens[i]?.k;
  const fail = (): never => {
    throw tokens[i] ? new ExprError("unexpected", tokens[i].text) : new ExprError("end");
  };

  function binary(level: number): Expr {
    if (level === LEVELS.length) return unary();
    const { ops, right } = LEVELS[level];
    let a = binary(level + 1);
    while (ops.includes(peek() as BinOp)) {
      const op = tokens[i++].k as BinOp;
      const b = binary(right ? level : level + 1);
      a = { t: "bin", op, a, b };
    }
    return a;
  }
  function unary(): Expr {
    if (peek() === "not") {
      i++;
      return { t: "not", a: unary() };
    }
    if (peek() === "sub") {
      i++;
      return { t: "neg", a: unary() };
    }
    if (peek() === "all" || peek() === "some") {
      const q = tokens[i++].k as "all" | "some";
      if (peek() !== "id") throw new ExprError("quantifier");
      const v = tokens[i++].text;
      if (peek() !== ":") throw new ExprError("quantifier");
      i++;
      return { t: "quant", q, v, body: binary(0) };
    }
    return primary();
  }
  function primary(): Expr {
    const tok = tokens[i];
    if (!tok) return fail();
    if (tok.k === "true" || tok.k === "false") {
      i++;
      return { t: "const", v: tok.k === "true" };
    }
    if (tok.k === "num") {
      i++;
      return { t: "num", v: Number(tok.text) };
    }
    if (tok.k === "(") {
      i++;
      const e = binary(0);
      if (peek() !== ")") {
        if (tokens[i]) fail();
        throw new ExprError("unclosed");
      }
      i++;
      return e;
    }
    if (tok.k === "id") {
      i++;
      if (peek() !== "(") return { t: "var", name: tok.text };
      i++;
      const args: string[] = [];
      for (;;) {
        if (peek() !== "id") fail();
        args.push(tokens[i++].text);
        if (peek() === ",") {
          i++;
          continue;
        }
        if (peek() !== ")") fail();
        i++;
        return { t: "pred", name: tok.text, args };
      }
    }
    return fail();
  }
  const e = binary(0);
  if (i < tokens.length) fail();
  return e;
}

/** Reads a formula without throwing. */
export function tryParse(source: string): { expr: Expr; error: null } | { expr: null; error: ExprError } {
  try {
    return { expr: parseExpr(source), error: null };
  } catch (e) {
    if (e instanceof ExprError) return { expr: null, error: e };
    throw e;
  }
}

// ── Writing ─────────────────────────────────────────────────────────────────

const MATH: Record<BinOp, string> = { iff: "↔", imp: "→", or: "∨", xor: "⊕", and: "∧", eq: "=", ne: "≠", lt: "<", le: "≤", gt: ">", ge: "≥", add: "+", sub: "−", mul: "·", div: "/", mod: "mod" };
const CODE: Record<BinOp, string> = { iff: "<->", imp: "->", or: "||", xor: "^", and: "&&", eq: "==", ne: "!=", lt: "<", le: "<=", gt: ">", ge: ">=", add: "+", sub: "-", mul: "*", div: "/", mod: "%" };
/** a op b op c needs no brackets. */
const CHAINS = new Set<BinOp>(["or", "and", "xor", "add", "mul"]);

/** Writes a formula with only the brackets it needs (plus the ones that make a mix of ∧ and ∨ readable). */
export function printExpr(e: Expr, style: "math" | "code" = "math"): string {
  const ops = style === "math" ? MATH : CODE;
  const tight = LEVELS.length;
  const go = (x: Expr, min: number): string => {
    switch (x.t) {
      case "const":
        return style === "math" ? (x.v ? "⊤" : "⊥") : String(x.v);
      case "num":
        return String(x.v);
      case "var":
        return x.name;
      case "pred":
        return `${x.name}(${x.args.join(", ")})`;
      case "not":
        return (style === "math" ? "¬" : "!") + go(x.a, tight);
      case "neg":
        return "-" + go(x.a, tight);
      case "quant": {
        const s = style === "math" ? `${x.q === "all" ? "∀" : "∃"}${x.v}: ${go(x.body, 0)}` : `${x.q} ${x.v}: ${go(x.body, 0)}`;
        return min > 0 ? `(${s})` : s;
      }
      case "bin": {
        const level = levelOf(x.op);
        const side = (y: Expr, isRight: boolean) => {
          const same = y.t === "bin" && y.op === x.op && (CHAINS.has(x.op) ? !isRight : false);
          // ∧ inside ∨ is legal without brackets, but brackets make the grouping visible.
          const mixed = x.op === "or" && y.t === "bin" && (y.op === "and" || y.op === "xor");
          return same ? go(y, level) : go(y, mixed ? tight : level + 1);
        };
        const s = `${side(x.a, false)} ${ops[x.op]} ${side(x.b, true)}`;
        return level < min ? `(${s})` : s;
      }
    }
  };
  return go(e, 0);
}

export function sameExpr(a: Expr, b: Expr): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Free names in the order they appear (bound variables and predicate arguments left out). */
export function namesOf(e: Expr): string[] {
  const out = new Set<string>();
  const walk = (x: Expr) => {
    if (x.t === "var") out.add(x.name);
    else if (x.t === "not" || x.t === "neg") walk(x.a);
    else if (x.t === "bin") {
      walk(x.a);
      walk(x.b);
    } else if (x.t === "quant") walk(x.body);
  };
  walk(e);
  return [...out];
}

export function hasQuantifiers(e: Expr): boolean {
  if (e.t === "quant" || e.t === "pred") return true;
  if (e.t === "not" || e.t === "neg") return hasQuantifiers(e.a);
  return e.t === "bin" ? hasQuantifiers(e.a) || hasQuantifiers(e.b) : false;
}

const LOGICAL = new Set<BinOp>(["iff", "imp", "or", "xor", "and"]);
/** The logical connectives used, one entry per use ("and", "not"…): the length of a condition. */
export function connectives(e: Expr): string[] {
  if (e.t === "not") return ["not", ...connectives(e.a)];
  if (e.t === "neg") return connectives(e.a);
  if (e.t === "quant") return connectives(e.body);
  if (e.t === "bin") return [...(LOGICAL.has(e.op) ? [e.op] : []), ...connectives(e.a), ...connectives(e.b)];
  return [];
}

/** Every compound part of a formula, inner parts first: the columns of a full truth table. */
export function subformulas(e: Expr): Expr[] {
  const out: Expr[] = [];
  const walk = (x: Expr) => {
    if (x.t === "not") walk(x.a);
    else if (x.t === "bin") {
      walk(x.a);
      walk(x.b);
    } else return;
    if (x.t === "bin" && !LOGICAL.has(x.op) && !["eq", "ne", "lt", "le", "gt", "ge"].includes(x.op)) return;
    if (!out.some((y) => sameExpr(x, y))) out.push(x);
  };
  walk(e);
  return out;
}

// ── Values ──────────────────────────────────────────────────────────────────

/** A variable is boolean, or an integer between two bounds. */
export type Domain = "bool" | [min: number, max: number];
export type Domains = Record<string, Domain>;
export type Value = boolean | number;
export type Env = Record<string, Value>;

/** Checks names and types; a formula must be a condition (true or false). */
export function checkTypes(e: Expr, domains: Domains): void {
  const type = (x: Expr): "bool" | "num" => {
    const need = (y: Expr, want: "bool" | "num") => {
      if (type(y) !== want) throw new ExprError(want === "bool" ? "needBool" : "needNumber", printExpr(y, "code"));
    };
    switch (x.t) {
      case "const":
        return "bool";
      case "num":
        return "num";
      case "var":
        if (!Object.hasOwn(domains, x.name)) throw new ExprError("unknownName", x.name);
        return domains[x.name] === "bool" ? "bool" : "num";
      case "pred":
      case "quant":
        throw new ExprError("quantifier");
      case "not":
        need(x.a, "bool");
        return "bool";
      case "neg":
        need(x.a, "num");
        return "num";
      case "bin":
        if (LOGICAL.has(x.op)) {
          need(x.a, "bool");
          need(x.b, "bool");
          return "bool";
        }
        if (x.op === "eq" || x.op === "ne") {
          if (type(x.a) !== type(x.b)) throw new ExprError("mixed", printExpr(x, "code"));
          return "bool";
        }
        need(x.a, "num");
        need(x.b, "num");
        return ["lt", "le", "gt", "ge"].includes(x.op) ? "bool" : "num";
    }
  };
  if (type(e) !== "bool") throw new ExprError("needBool", printExpr(e, "code"));
}

function apply(op: BinOp, a: Value, b: Value): Value {
  switch (op) {
    case "iff":
    case "eq":
      return a === b;
    case "xor":
    case "ne":
      return a !== b;
    case "imp":
      return !a || !!b;
    case "or":
      return !!a || !!b;
    case "and":
      return !!a && !!b;
    case "lt":
      return a < b;
    case "le":
      return a <= b;
    case "gt":
      return a > b;
    case "ge":
      return a >= b;
    case "add":
      return Number(a) + Number(b);
    case "sub":
      return Number(a) - Number(b);
    case "mul":
      return Number(a) * Number(b);
    case "div":
      return Number(a) / Number(b);
    case "mod":
      return Number(a) % Number(b);
  }
}

export function evaluate(e: Expr, env: Env): Value {
  switch (e.t) {
    case "const":
    case "num":
      return e.v;
    case "var":
      if (!Object.hasOwn(env, e.name)) throw new ExprError("unknownName", e.name);
      return env[e.name];
    case "not":
      return !evaluate(e.a, env);
    case "neg":
      return -Number(evaluate(e.a, env));
    case "bin":
      return apply(e.op, evaluate(e.a, env), evaluate(e.b, env));
    default:
      throw new ExprError("quantifier");
  }
}

export const MAX_CASES = 60_000;

/** Every combination of values: true before false, numbers upwards, the first name changing slowest. */
export function assignments(domains: Domains): Env[] {
  const names = Object.keys(domains);
  const size = names.reduce((n, k) => n * (domains[k] === "bool" ? 2 : domains[k][1] - domains[k][0] + 1), 1);
  if (size > MAX_CASES) throw new ExprError("tooBig");
  let out: Env[] = [{}];
  for (const name of names) {
    const d = domains[name];
    const values: Value[] = d === "bool" ? [true, false] : Array.from({ length: d[1] - d[0] + 1 }, (_, i) => d[0] + i);
    out = out.flatMap((env) => values.map((v) => ({ ...env, [name]: v })));
  }
  return out;
}

export const boolDomains = (names: string[]): Domains => Object.fromEntries(names.map((n) => [n, "bool" as const]));

export type TruthClass = "tautology" | "contradiction" | "contingent";
export function classify(e: Expr, domains: Domains = boolDomains(namesOf(e))): TruthClass {
  const values = assignments(domains).map((env) => evaluate(e, env));
  return values.every(Boolean) ? "tautology" : values.some(Boolean) ? "contingent" : "contradiction";
}

/** The first case in which two conditions differ; null when they are equivalent. */
export function difference(a: Expr, b: Expr, domains: Domains): Env | null {
  return assignments(domains).find((env) => evaluate(a, env) !== evaluate(b, env)) ?? null;
}

/** A case with true premises and a false conclusion; null when the argument is valid. */
export function counterexample(premises: Expr[], conclusion: Expr, domains: Domains): Env | null {
  return assignments(domains).find((env) => premises.every((p) => evaluate(p, env)) && !evaluate(conclusion, env)) ?? null;
}
