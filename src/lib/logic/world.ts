/**
 * Finite worlds for predicate logic: a few objects, properties (admin(x)) and relations (reviews(x, y)).
 * Quantified formulas are evaluated by looking at every object, like Array.every and Array.some.
 */
import { ExprError, type Expr } from "./expr";

export type World = {
  objects: string[];
  /** For every property, whether each object has it. */
  props: Record<string, boolean[]>;
  /** For every relation, a matrix: rels.reviews[i][j] means "object i reviews object j". */
  rels: Record<string, boolean[][]>;
};
/** How worlds are written in exercises: {admin: ["ann"], reviews: ["ann>bob"]}. */
export type Facts = Record<string, string[]>;

/** Predicate names with the number of their arguments. */
export type Signature = Record<string, number>;

export function signatureOf(e: Expr, into: Signature = {}): Signature {
  if (e.t === "pred") {
    if (e.args.length > 2 || (Object.hasOwn(into, e.name) && into[e.name] !== e.args.length)) throw new ExprError("arity", e.name);
    into[e.name] = e.args.length;
  } else if (e.t === "not" || e.t === "neg") signatureOf(e.a, into);
  else if (e.t === "bin") {
    signatureOf(e.a, into);
    signatureOf(e.b, into);
  } else if (e.t === "quant") signatureOf(e.body, into);
  return into;
}

export function makeWorld(objects: string[], props: string[], rels: string[], facts: Facts = {}): World {
  const has = (name: string, key: string) => facts[name]?.includes(key) ?? false;
  return {
    objects,
    props: Object.fromEntries(props.map((p) => [p, objects.map((o) => has(p, o))])),
    rels: Object.fromEntries(rels.map((r) => [r, objects.map((a) => objects.map((b) => has(r, `${a}>${b}`)))])),
  };
}

/** Whether a closed formula is true in a world. Names that aren't bound by a quantifier are objects. */
export function holds(e: Expr, w: World): boolean {
  const at = (name: string, env: Record<string, number>) => {
    const i = Object.hasOwn(env, name) ? env[name] : w.objects.indexOf(name);
    if (i < 0) throw new ExprError("unknownName", name);
    return i;
  };
  const go = (x: Expr, env: Record<string, number>): boolean => {
    switch (x.t) {
      case "const":
        return x.v;
      case "pred": {
        if (x.args.length === 1) {
          if (!Object.hasOwn(w.props, x.name)) throw new ExprError(Object.hasOwn(w.rels, x.name) ? "arity" : "unknownPred", x.name);
          return w.props[x.name][at(x.args[0], env)];
        }
        if (x.args.length !== 2) throw new ExprError("arity", x.name);
        if (!Object.hasOwn(w.rels, x.name)) throw new ExprError(Object.hasOwn(w.props, x.name) ? "arity" : "unknownPred", x.name);
        return w.rels[x.name][at(x.args[0], env)][at(x.args[1], env)];
      }
      case "not":
        return !go(x.a, env);
      case "quant": {
        const each = w.objects.map((_, i) => () => go(x.body, { ...env, [x.v]: i }));
        return x.q === "all" ? each.every((f) => f()) : each.some((f) => f());
      }
      case "bin":
        if (x.op === "eq" || x.op === "ne") {
          if (x.a.t !== "var" || x.b.t !== "var") throw new ExprError("mixed");
          return (at(x.a.name, env) === at(x.b.name, env)) === (x.op === "eq");
        }
        // Both sides are always read, so a wrong name is reported in every world.
        switch (x.op) {
          case "and": {
            const [a, b] = [go(x.a, env), go(x.b, env)];
            return a && b;
          }
          case "or": {
            const [a, b] = [go(x.a, env), go(x.b, env)];
            return a || b;
          }
          case "imp": {
            const [a, b] = [go(x.a, env), go(x.b, env)];
            return !a || b;
          }
          case "iff":
            return go(x.a, env) === go(x.b, env);
          case "xor":
            return go(x.a, env) !== go(x.b, env);
          default:
            throw new ExprError("needBool");
        }
      default:
        throw new ExprError("needBool", x.t === "var" ? x.name : "");
    }
  };
  return go(e, {});
}

/** Every world with 1, 2, 3… objects that fits into about 4000 cases per size. */
function* worlds(sig: Signature): Generator<World> {
  const unary = Object.keys(sig).filter((k) => sig[k] === 1);
  const binary = Object.keys(sig).filter((k) => sig[k] === 2);
  for (let n = 1; n <= 4; n++) {
    const bits = unary.length * n + binary.length * n * n;
    if (bits > 12) return;
    const objects = ["a", "b", "c", "d"].slice(0, n);
    for (let code = 0; code < 2 ** bits; code++) {
      let k = 0;
      const bit = () => ((code >> k++) & 1) === 1;
      yield {
        objects,
        props: Object.fromEntries(unary.map((p) => [p, objects.map(bit)])),
        rels: Object.fromEntries(binary.map((r) => [r, objects.map(() => objects.map(bit))])),
      };
    }
  }
}

/** A small world in which two closed formulas differ; null when none of up to four objects tells them apart. */
export function worldDifference(a: Expr, b: Expr): World | null {
  for (const w of worlds(signatureOf(b, signatureOf(a)))) if (holds(a, w) !== holds(b, w)) return w;
  return null;
}

/** A small world with true premises and a false conclusion. */
export function worldCounterexample(premises: Expr[], conclusion: Expr): World | null {
  const sig: Signature = {};
  for (const e of [...premises, conclusion]) signatureOf(e, sig);
  for (const w of worlds(sig)) if (premises.every((p) => holds(p, w)) && !holds(conclusion, w)) return w;
  return null;
}

/** "admin: a, b; reviews: a>b": a world in one line. */
export function describeWorld(w: World): string {
  const list = (xs: string[]) => (xs.length ? xs.join(", ") : "—");
  return [
    w.objects.join(", "),
    ...Object.entries(w.props).map(([p, v]) => `${p}: ${list(w.objects.filter((_, i) => v[i]))}`),
    ...Object.entries(w.rels).map(([r, m]) => `${r}: ${list(w.objects.flatMap((a, i) => w.objects.filter((_, j) => m[i][j]).map((b) => `${a}→${b}`)))}`),
  ].join(" · ");
}
