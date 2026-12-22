/**
 * The exercise format of "logic" practices. A practice slide keeps its exercise in `setup` as JSON
 * (LogicSpec): one or more sections, each played in one of the playgrounds below. Like English exercises, the
 * answers are checked in the learner's browser (./check.ts) and the checklist is graded on the server.
 *
 *   truth-table  fill in the columns of a truth table; optionally say what kind of formula it is
 *   formula      write a condition: from plain English, or a shorter form of a given one. Any equivalent answer
 *                is right; a wrong one gets the case in which it differs
 *   assign       choose values that satisfy every rule: counterexamples, knights and knaves, test inputs
 *   proof        build a proof line by line from rules of inference
 *   world        change a small world (who is an admin, who reviews whom) until statements are true or false
 *   venn         shade the regions of a Venn diagram
 *   grid         a logic grid puzzle: who, what, where
 *   order        put lines (steps of an argument, of a proof, of a program) in order; some don't belong
 *   table        a table with cells to type ([[12|twelve]]) or choose ({{yes/*no}}): traces, decision tables
 *   answer       short answers: a word, a number, or an estimate within a range
 *   choice       one or several right options, with an explanation
 *   sort, match  statements sorted into groups, or paired
 *   bisect       find the first bad item with a limited number of tests (the answers are always the unlucky ones)
 *   probe        discover a hidden rule by testing it, and try to break your own idea before you answer
 *
 * Formulas are written as in ./expr.ts. Texts may use **bold** and `code`.
 */
import { z } from "zod";
import { assignments, boolDomains, checkTypes, connectives, evaluate, ExprError, hasQuantifiers, namesOf, parseExpr, type Domains, type Env, type Expr } from "./expr";
import { gridSolutions } from "./grid";
import { checkProof, RULE_IDS } from "./proof";
import { holds, makeWorld, signatureOf } from "./world";

const text = z.string().min(1);
const localized = z.union([text, z.object({ en: text, uk: text })]);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/i, "letters, digits and dashes");
const formula = z.string().min(1);
const domain = z.union([z.literal("bool"), z.tuple([z.number().int(), z.number().int()])]);
const facts = z.record(z.string(), z.array(z.string()));

const base = {
  id: id.optional(),
  instructions: localized,
  /** A worked example or a hint shown under the instructions. */
  example: text.optional(),
};
const item = {
  id: id.optional(),
  /** Why the answer is what it is; shown once the item is right, or with the key. */
  why: text.optional(),
};

const sectionSchema = z.discriminatedUnion("kind", [
  z.object({
    ...base,
    kind: z.literal("truth-table"),
    items: z
      .array(
        z.object({
          ...item,
          prompt: text.optional(),
          /** Columns to fill in. */
          columns: z.array(formula).min(1).max(6),
          /** Columns shown filled in. */
          given: z.array(formula).optional(),
          /** Also ask whether the last column is a tautology, a contradiction or contingent. */
          classify: z.boolean().optional(),
        }),
      )
      .min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("formula"),
    items: z
      .array(
        z.object({
          ...item,
          prompt: text,
          /** What the names stand for. Integers need a range: {age: {means: "the user's age", range: [0, 120]}}. */
          names: z.record(z.string(), z.union([z.string(), z.object({ means: z.string().optional(), range: z.tuple([z.number().int(), z.number().int()]) })])).optional(),
          /** The condition to rewrite, put into the editor at the start. */
          start: z.string().optional(),
          answer: formula,
          /** At most so many connectives (and, or, not, ->…): for simplification. */
          max: z.number().int().min(0).optional(),
          /** Connectives that can't be used: not, and, or, xor, imp, iff. */
          ban: z.array(z.enum(["not", "and", "or", "xor", "imp", "iff"])).optional(),
        }),
      )
      .min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("assign"),
    items: z
      .array(
        z.object({
          ...item,
          prompt: text,
          vars: z.record(z.string(), z.object({ label: z.string().optional(), domain: domain.optional() })),
          /** Every rule must hold. `text` is shown instead of the formula. */
          rules: z.array(z.object({ text: text.optional(), f: formula })).min(1),
          /** What true and false mean on the switches ("knight", "knave"). */
          labels: z.tuple([text, text]).optional(),
          /** Show at once which rules hold. */
          live: z.boolean().optional(),
          /** The author's claim that there is only one solution (checked). */
          unique: z.boolean().optional(),
        }),
      )
      .min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("proof"),
    items: z
      .array(
        z.object({
          ...item,
          prompt: text.optional(),
          premises: z.array(formula),
          goal: formula,
          names: z.record(z.string(), z.string()).optional(),
          /** The rules offered; all of them when left out. */
          rules: z.array(z.enum(RULE_IDS as [string, ...string[]])).optional(),
          /** A proof that works (checked); shown as the key. */
          solution: z.array(z.object({ f: formula, rule: z.string(), refs: z.array(z.number().int()) })).min(1),
        }),
      )
      .min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("world"),
    items: z
      .array(
        z.object({
          ...item,
          prompt: text,
          objects: z.array(z.string().regex(/^[A-Za-z_]\w*$/)).min(1).max(6),
          props: z.record(z.string(), z.string()).optional(),
          rels: z.record(z.string(), z.string()).optional(),
          /** The world at the start, and names that can't be changed. */
          init: facts.optional(),
          locked: z.array(z.string()).optional(),
          statements: z.array(z.object({ f: formula, text: text.optional(), want: z.boolean() })).min(1),
          live: z.boolean().optional(),
          /** A world that works (checked); shown as the key. */
          solution: facts,
        }),
      )
      .min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("venn"),
    items: z.array(z.object({ ...item, prompt: text, sets: z.array(z.string().regex(/^[A-Za-z_]\w*$/)).min(2).max(3), labels: z.array(z.string()).optional(), expr: formula })).min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("grid"),
    story: text.optional(),
    /** The first category gives the rows; its order is the order used by <, << and ~ in clue rules. */
    categories: z.array(z.object({ id, label: text, items: z.array(text).min(2).max(6) })).min(2).max(4),
    /** `rule`: the clue for the solver (./grid.ts). The clues must leave exactly one solution. */
    clues: z.array(z.object({ text, rule: text })).min(1),
    why: text.optional(),
  }),
  z.object({
    ...base,
    kind: z.literal("order"),
    items: z
      .array(
        z.object({
          ...item,
          prompt: text.optional(),
          /** The lines in the right order. */
          lines: z.array(text).min(2),
          /** Lines that don't belong. */
          extra: z.array(text).optional(),
          /** When several orders are right: pairs [a, b] of line numbers (from 1), a before b. */
          before: z.array(z.tuple([z.number().int().min(1), z.number().int().min(1)])).optional(),
          code: z.boolean().optional(),
        }),
      )
      .min(1),
  }),
  z.object({ ...base, kind: z.literal("table"), code: text.optional(), columns: z.array(z.string()).min(1), rows: z.array(z.array(z.string())).min(1), why: text.optional() }),
  z.object({
    ...base,
    kind: z.literal("answer"),
    items: z
      .array(z.object({ ...item, prompt: text, code: text.optional(), answers: z.array(text).min(1).optional(), range: z.tuple([z.number(), z.number()]).optional(), unit: text.optional() }))
      .min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("choice"),
    items: z
      .array(z.object({ ...item, prompt: text, code: text.optional(), options: z.array(text).min(2).max(8), answer: z.union([z.number().int().min(0), z.array(z.number().int().min(0)).min(1)]) }))
      .min(1),
  }),
  z.object({ ...base, kind: z.literal("sort"), groups: z.array(z.object({ id, label: text })).min(2), items: z.array(z.object({ ...item, text, group: id })).min(1) }),
  z.object({ ...base, kind: z.literal("match"), pairs: z.array(z.object({ ...item, left: text, right: text })).min(2), extra: z.array(text).optional() }),
  z.object({
    ...base,
    kind: z.literal("bisect"),
    items: z
      .array(z.object({ ...item, prompt: text, total: z.number().int().min(4).max(128), budget: z.number().int().min(1), unit: text, good: text, bad: text }))
      .min(1),
  }),
  z.object({
    ...base,
    kind: z.literal("probe"),
    items: z
      .array(
        z.object({
          ...item,
          prompt: text,
          vars: z.array(z.string().regex(/^[a-z]\w*$/)).min(1).max(4),
          range: z.tuple([z.number().int(), z.number().int()]),
          /** The hidden rule. */
          rule: formula,
          /** An example that fits, shown at the start. */
          first: z.array(z.number().int()),
          options: z.array(text).min(2).max(6),
          answer: z.number().int().min(0),
          /** Tests answered "no" that are needed before the answer counts: ideas are tested by trying to break them. */
          minNo: z.number().int().min(0).optional(),
        }),
      )
      .min(1),
  }),
]);

export const logicSpecSchema = z.object({ sections: z.array(sectionSchema).min(1) });
export type LogicSpecInput = z.input<typeof logicSpecSchema>;
type RawSection = z.infer<typeof sectionSchema>;
export type LogicKind = RawSection["kind"];
export const LOGIC_KINDS = sectionSchema.options.map((o) => o.shape.kind.value) as LogicKind[];

// ── Table cells ─────────────────────────────────────────────────────────────

export type Blank = { id: string; answers: string[]; /** A drop-down when present. */ options?: string[] };
export type CellPart = { type: "text"; text: string } | { type: "blank"; blank: Blank };

/** "x = [[3]]" or "{{yes/*no}}": the text and the blanks of a table cell. */
export function parseCell(source: string, prefix: string): { parts: CellPart[]; errors: string[] } {
  const parts: CellPart[] = [];
  const errors: string[] = [];
  let last = 0;
  let n = 0;
  for (const m of source.matchAll(/\[\[(.*?)\]\]|\{\{(.*?)\}\}/g)) {
    if (m.index > last) parts.push({ type: "text", text: source.slice(last, m.index) });
    last = m.index + m[0].length;
    const blankId = `${prefix}-${++n}`;
    if (m[2] !== undefined) {
      const raw = m[2].split("/").map((o) => o.trim());
      const right = raw.filter((o) => o.startsWith("*")).map((o) => o.slice(1).trim());
      if (raw.length < 2 || right.length !== 1) errors.push(`"${m[0]}" needs two or more options, one of them marked with *`);
      parts.push({ type: "blank", blank: { id: blankId, answers: right, options: raw.map((o) => o.replace(/^\*/, "").trim()) } });
    } else {
      const answers = m[1].split("|").map((a) => a.trim());
      if (answers.some((a) => !a)) errors.push(`"${m[0]}" has an empty answer`);
      parts.push({ type: "blank", blank: { id: blankId, answers } });
    }
  }
  if (last < source.length) parts.push({ type: "text", text: source.slice(last) });
  return { parts, errors };
}

// ── Normalised exercises ────────────────────────────────────────────────────

type WithIds<S, K extends string> = S extends unknown
  ? Omit<S, K | "id"> & { id: string } & { [P in K & keyof S]: S[P] extends (infer I)[] ? (I & { id: string })[] : never }
  : never;
export type Section =
  | WithIds<Exclude<RawSection, { kind: "grid" | "table" | "match" }>, "items">
  | WithIds<Extract<RawSection, { kind: "match" }>, "pairs">
  | (Extract<RawSection, { kind: "table" }> & { id: string; cells: CellPart[][][] })
  | (Extract<RawSection, { kind: "grid" }> & { id: string; /** For every row, the item of each further category. */ solution: number[][] });
export type LogicSpec = { sections: Section[] };
export type SectionOf<K extends LogicKind> = Extract<Section, { kind: K }>;
export type ItemOf<K extends Exclude<LogicKind, "grid" | "table" | "match">> = SectionOf<K>["items"][number];

const NUMBERED: Record<string, string> = { sections: "section", items: "item", pairs: "pair", groups: "group", rules: "rule", statements: "statement", clues: "clue", rows: "row", options: "option", columns: "column" };
function readablePath(path: PropertyKey[]): string {
  const out: string[] = [];
  for (let i = 0; i < path.length; i++) {
    const key = String(path[i]);
    const next = path[i + 1];
    if (NUMBERED[key] && typeof next === "number") {
      out.push(`${NUMBERED[key]} ${next + 1}`);
      i++;
    } else out.push(key);
  }
  return out.join(", ") || "exercise";
}

/** The value ranges of the names of a "formula" item. */
export function formulaDomains(it: ItemOf<"formula">): Domains {
  const answer = parseExpr(it.answer);
  const names = new Set([...(hasQuantifiers(answer) ? [] : namesOf(answer)), ...(it.start && !hasQuantifiers(answer) ? namesOf(parseExpr(it.start)) : [])]);
  for (const n of Object.keys(it.names ?? {})) names.add(n);
  return Object.fromEntries(
    [...names].map((n) => {
      const d = it.names?.[n];
      return [n, d && typeof d === "object" ? d.range : ("bool" as const)];
    }),
  );
}

export const assignDomains = (it: ItemOf<"assign">): Domains => Object.fromEntries(Object.entries(it.vars).map(([n, v]) => [n, v.domain ?? "bool"]));

/** Every choice of values that satisfies the rules of an "assign" item. */
export function assignSolutions(it: ItemOf<"assign">): Env[] {
  const rules = it.rules.map((r) => parseExpr(r.f));
  return assignments(assignDomains(it)).filter((env) => rules.every((r) => evaluate(r, env)));
}

/** The variables of a truth table, in the order of its rows' columns. */
export function tableVars(it: ItemOf<"truth-table">): string[] {
  return [...new Set([...(it.given ?? []), ...it.columns].flatMap((c) => namesOf(parseExpr(c))))].sort();
}

function checkItem(section: Section, at: (id: string) => string, errors: string[]) {
  const guard = (where: string, f: () => void) => {
    try {
      f();
    } catch (e) {
      if (!(e instanceof ExprError)) throw e;
      errors.push(`${where}: ${e.message}`);
    }
  };
  const condition = (f: string, domains: Domains) => {
    const e: Expr = parseExpr(f);
    checkTypes(e, domains);
    return e;
  };
  switch (section.kind) {
    case "truth-table":
      for (const it of section.items)
        guard(at(it.id), () => {
          const vars = tableVars(it);
          if (vars.length > 4) errors.push(`${at(it.id)}: more than four variables`);
          for (const c of [...(it.given ?? []), ...it.columns]) condition(c, boolDomains(vars));
        });
      break;
    case "formula":
      for (const it of section.items)
        guard(at(it.id), () => {
          const answer = parseExpr(it.answer);
          if (hasQuantifiers(answer)) signatureOf(answer);
          else {
            const domains = formulaDomains(it);
            condition(it.answer, domains);
            if (it.start) condition(it.start, domains);
            assignments(domains);
          }
          const used = connectives(answer);
          if (it.max !== undefined && used.length > it.max) errors.push(`${at(it.id)}: the answer uses ${used.length} connectives, more than ${it.max}`);
          for (const b of it.ban ?? []) if (used.includes(b)) errors.push(`${at(it.id)}: the answer uses "${b}", which is banned`);
        });
      break;
    case "assign":
      for (const it of section.items)
        guard(at(it.id), () => {
          for (const r of it.rules) condition(r.f, assignDomains(it));
          const n = assignSolutions(it).length;
          if (n === 0) errors.push(`${at(it.id)}: the rules can't all hold`);
          if (it.unique && n > 1) errors.push(`${at(it.id)}: there are ${n} solutions, not one`);
        });
      break;
    case "proof":
      for (const it of section.items)
        guard(at(it.id), () => {
          const run = checkProof(it.premises, it.goal, it.solution, it.rules);
          const bad = run.lines.find((l) => l.problem);
          if (bad) errors.push(`${at(it.id)}: line ${bad.n} of the solution: ${bad.problem}`);
          else if (!run.done) errors.push(`${at(it.id)}: the solution doesn't reach the goal`);
        });
      break;
    case "world":
      for (const it of section.items)
        guard(at(it.id), () => {
          const props = Object.keys(it.props ?? {});
          const rels = Object.keys(it.rels ?? {});
          for (const [name, list] of [...Object.entries(it.init ?? {}), ...Object.entries(it.solution)])
            for (const x of list) {
              const parts = x.split(">");
              if (!(props.includes(name) ? parts.length === 1 : rels.includes(name) && parts.length === 2) || parts.some((p) => !it.objects.includes(p))) errors.push(`${at(it.id)}: bad fact ${name}: ${x}`);
            }
          for (const name of it.locked ?? [])
            if ([...(it.init?.[name] ?? [])].sort().join() !== [...(it.solution[name] ?? [])].sort().join()) errors.push(`${at(it.id)}: the solution changes the locked "${name}"`);
          const w = makeWorld(it.objects, props, rels, it.solution);
          it.statements.forEach((s, i) => {
            if (holds(parseExpr(s.f), w) !== s.want) errors.push(`${at(it.id)}: the solution fails statement ${i + 1}`);
          });
          const start = makeWorld(it.objects, props, rels, it.init);
          if (it.statements.every((s) => holds(parseExpr(s.f), start) === s.want)) errors.push(`${at(it.id)}: already solved at the start`);
        });
      break;
    case "venn":
      for (const it of section.items) guard(at(it.id), () => void condition(it.expr, boolDomains(it.sets)));
      break;
    case "order":
      for (const it of section.items) for (const [a, b] of it.before ?? []) if (a > it.lines.length || b > it.lines.length || a >= b) errors.push(`${at(it.id)}: "before" pairs are line numbers, the earlier one first`);
      break;
    case "answer":
      for (const it of section.items) if (!it.answers === !it.range) errors.push(`${at(it.id)}: give answers or a range`);
      break;
    case "choice":
      for (const it of section.items) if ([it.answer].flat().some((a) => a >= it.options.length)) errors.push(`${at(it.id)}: the answer is not one of the options`);
      break;
    case "sort": {
      const groups = new Set(section.groups.map((g) => g.id));
      for (const it of section.items) if (!groups.has(it.group)) errors.push(`${at(it.id)}: unknown group "${it.group}"`);
      break;
    }
    case "match": {
      const rights = [...section.pairs.map((p) => p.right), ...(section.extra ?? [])];
      if (new Set(rights).size !== rights.length) errors.push(`section ${section.id}: two partners are the same`);
      break;
    }
    case "bisect":
      for (const it of section.items) if (2 ** it.budget < it.total) errors.push(`${at(it.id)}: ${it.budget} tests can't tell ${it.total} cases apart`);
      break;
    case "probe":
      for (const it of section.items)
        guard(at(it.id), () => {
          const domains = Object.fromEntries(it.vars.map((v) => [v, it.range]));
          const rule = condition(it.rule, domains);
          if (it.first.length !== it.vars.length) errors.push(`${at(it.id)}: the first example needs ${it.vars.length} numbers`);
          else if (!evaluate(rule, Object.fromEntries(it.vars.map((v, i) => [v, it.first[i]])))) errors.push(`${at(it.id)}: the first example doesn't fit the rule`);
          if (it.answer >= it.options.length) errors.push(`${at(it.id)}: the answer is not one of the options`);
        });
      break;
  }
}

/** Reads, validates and normalises an exercise. `errors` explain what is wrong when `spec` is null. */
export function readLogicSpec(input: unknown): { spec: LogicSpec | null; errors: string[] } {
  const parsed = logicSpecSchema.safeParse(input);
  if (!parsed.success) return { spec: null, errors: parsed.error.issues.map((i) => `${readablePath(i.path)}: ${i.message}`) };
  const errors: string[] = [];
  const seen = new Set<string>();
  const withIds = <T extends { id?: string }>(list: T[]) => list.map((x, i) => ({ ...x, id: x.id ?? String(i + 1) }));
  const sections = parsed.data.sections.map((raw, si): Section => {
    const sid = raw.id ?? String(si + 1);
    if (seen.has(sid)) errors.push(`section ${sid}: duplicate section id`);
    seen.add(sid);
    let section: Section;
    if (raw.kind === "grid") {
      const { solutions, errors: e } = gridSolutions(raw.categories, raw.clues.map((c) => c.rule));
      errors.push(...e.map((x) => `section ${sid}: ${x}`));
      if (!e.length && solutions.length !== 1) errors.push(`section ${sid}: the clues leave ${solutions.length === 0 ? "no solution" : "more than one solution"}`);
      section = { ...raw, id: sid, solution: solutions[0] ?? [] };
    } else if (raw.kind === "table") {
      if (raw.rows.some((r) => r.length !== raw.columns.length)) errors.push(`section ${sid}: every row needs ${raw.columns.length} cells`);
      const cells = raw.rows.map((row, r) =>
        row.map((cell, c) => {
          const { parts, errors: e } = parseCell(cell, `r${r + 1}c${c + 1}`);
          errors.push(...e.map((x) => `section ${sid}: ${x}`));
          return parts;
        }),
      );
      section = { ...raw, id: sid, cells };
    } else if (raw.kind === "match") section = { ...raw, id: sid, pairs: withIds(raw.pairs) };
    else section = { ...raw, id: sid, items: withIds(raw.items as { id?: string }[]) } as Section;
    checkItem(section, (iid) => `section ${sid}, item ${iid}`, errors);
    const ids = itemIds(section);
    if (ids.length === 0) errors.push(`section ${sid}: nothing to answer`);
    if (new Set(ids).size !== ids.length) errors.push(`section ${sid}: duplicate item ids`);
    return section;
  });
  return errors.length ? { spec: null, errors } : { spec: { sections }, errors: [] };
}

/** Parses a slide's `setup`; null when it isn't a valid exercise. */
export function parseLogicSpec(setup: string): LogicSpec | null {
  try {
    return readLogicSpec(JSON.parse(setup)).spec;
  } catch {
    return null;
  }
}

export const blanksOf = (cells: CellPart[][][]): Blank[] => cells.flatMap((row) => row.flatMap((cell) => cell.flatMap((p) => (p.type === "blank" ? [p.blank] : []))));

/** The graded items of a section, in order. A truth table is graded column by column. */
export function itemIds(section: Section): string[] {
  switch (section.kind) {
    case "truth-table":
      return section.items.flatMap((it) => [...it.columns.map((_, c) => `${it.id}-c${c + 1}`), ...(it.classify ? [`${it.id}-class`] : [])]);
    case "table":
      return blanksOf(section.cells).map((b) => b.id);
    case "grid":
      return section.categories[0].items.map((_, i) => `row-${i + 1}`);
    case "match":
      return section.pairs.map((p) => p.id);
    default:
      return section.items.map((it) => it.id);
  }
}
