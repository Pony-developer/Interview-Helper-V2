"use client";

import { Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  boolDomains,
  checkTypes,
  classify,
  counterexample,
  describeWorld,
  difference,
  ExprError,
  hasQuantifiers,
  holds,
  makeWorld,
  namesOf,
  parseExpr,
  printExpr,
  signatureOf,
  subformulas,
  tryParse,
  vennRegions,
  worldCounterexample,
  type Expr,
  type Facts,
  type ProofStep,
} from "@/lib/logic";
import { envText, FormulaInput, smallBtn, TruthValue, useExprMessage } from "./parts";
import { ProofBoard } from "./Proof";
import { FullTruthTable } from "./Tables";
import { VennDiagram, WorldEditor } from "./Worlds";

const TABS = ["table", "argument", "proof", "world", "venn"] as const;
type Tab = (typeof TABS)[number];
const MAX_VARS = 5;

const card = "rounded-3xl bg-white p-5 shadow-card ring-1 ring-paper-3 sm:p-7";
const good = "rounded-xl bg-success-soft px-4 py-2.5 font-semibold text-success";
const bad = "rounded-xl bg-danger-soft px-4 py-2.5 font-semibold text-danger";

/** Reads propositional formulas; the first problem is reported. */
function readAll(sources: string[]): { exprs: Expr[]; vars: string[]; error: ExprError | null } {
  try {
    const exprs = sources.filter((s) => s.trim()).map(parseExpr);
    const vars = [...new Set(exprs.flatMap(namesOf))].sort();
    if (vars.length > MAX_VARS) throw new ExprError("tooBig");
    for (const e of exprs) checkTypes(e, boolDomains(vars));
    return { exprs, vars, error: null };
  } catch (e) {
    if (e instanceof ExprError) return { exprs: [], vars: [], error: e };
    throw e;
  }
}

/** The logic sandbox: truth tables, arguments, proofs, small worlds and Venn diagrams for any formula. */
export function LogicPlayground() {
  const t = useTranslations("logicPlayground");
  const [tab, setTab] = useState<Tab>("table");
  return (
    <div className="space-y-6">
      <div role="tablist" aria-label={t("tools")} className="flex flex-wrap gap-2">
        {TABS.map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            id={`logic-tab-${k}`}
            aria-selected={tab === k}
            aria-controls="logic-panel"
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${tab === k ? "bg-forest-700 text-white shadow-card" : "bg-white text-forest-800 ring-1 ring-paper-3 hover:ring-forest-600"}`}
          >
            {t(`tabs.${k}`)}
          </button>
        ))}
      </div>
      <div id="logic-panel" role="tabpanel" aria-labelledby={`logic-tab-${tab}`} className={card}>
        <p className="mb-5 max-w-3xl text-ink-muted">{t(`hints.${tab}`)}</p>
        {tab === "table" ? <TableTool /> : tab === "argument" ? <ArgumentTool /> : tab === "proof" ? <ProofTool /> : tab === "world" ? <WorldTool /> : <VennTool />}
      </div>
    </div>
  );
}

function Samples<T>({ items, onPick }: { items: { label: string; value: T }[]; onPick: (v: T) => void }) {
  const t = useTranslations("logicPlayground");
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
      {t("try")}
      {items.map((s) => (
        <button key={s.label} type="button" onClick={() => onPick(s.value)} className="rounded-full bg-paper-2 px-3 py-1 pointer-coarse:min-h-10 font-mono text-xs font-semibold text-forest-800 hover:bg-gold-100">
          {s.label}
        </button>
      ))}
    </p>
  );
}

function Problem({ error }: { error: ExprError }) {
  const message = useExprMessage();
  return <p className="rounded-xl bg-warning-soft px-4 py-2.5 text-sm text-warning">{message(error)}</p>;
}

const PAIRS: [string, string][] = [
  ["p -> q", "!p || q"],
  ["p -> q", "q -> p"],
  ["!(p || q)", "!p && !q"],
  ["(p && q) || (p && !q)", "p"],
  ["a ^ b ^ c", "a ^ (b ^ c)"],
];

function TableTool() {
  const t = useTranslations("logicPlayground");
  const tc = useTranslations("course.logic");
  const [a, setA] = useState("!(p && q)");
  const [b, setB] = useState("!p || !q");
  const { exprs, vars, error } = useMemo(() => readAll([a, b]), [a, b]);
  const [first, second] = exprs;
  const env = first && second ? difference(first, second, boolDomains(vars)) : null;
  const columns = first ? [...subformulas(first), ...(first.t === "var" ? [first] : []), ...(second ? [second] : [])] : [];
  return (
    <div className="space-y-5">
      <Samples
        items={PAIRS.map((pair) => ({ label: pair.join("  ≟  "), value: pair }))}
        onPick={([x, y]) => {
          setA(x);
          setB(y);
        }}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <FormulaInput value={a} onChange={setA} label={t("formula")} placeholder="p -> q" />
        <FormulaInput value={b} onChange={setB} label={t("second")} placeholder={t("secondPlaceholder")} />
      </div>
      {error ? (
        <Problem error={error} />
      ) : first ? (
        <>
          {second ? (
            <p role="status" className={env ? bad : good}>
              {env ? t("different", { where: envText(env) }) : t("equivalent")}
            </p>
          ) : (
            <p role="status" className="rounded-xl bg-paper-2 px-4 py-2.5 font-semibold text-ink">
              {t("isA", { kind: tc(`classes.${classify(first, boolDomains(vars))}`) })}
            </p>
          )}
          <FullTruthTable vars={vars} columns={columns} />
        </>
      ) : null}
    </div>
  );
}

function Premises({ list, onChange, quantifiers }: { list: string[]; onChange: (v: string[]) => void; quantifiers?: boolean }) {
  const t = useTranslations("logicPlayground");
  return (
    <div className="space-y-2">
      {list.map((p, i) => (
        <div key={i} className="flex items-start gap-2">
          <FormulaInput value={p} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} label={t("premise", { n: i + 1 })} placeholder={t("premise", { n: i + 1 })} quantifiers={quantifiers} />
          <button type="button" aria-label={t("removePremise", { n: i + 1 })} disabled={list.length === 1} onClick={() => onChange(list.filter((_, j) => j !== i))} className="mt-2 rounded-full p-1.5 text-ink-soft hover:bg-paper-2 disabled:opacity-30">
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...list, ""])} disabled={list.length >= 6} className={smallBtn}>
        <Plus aria-hidden className="h-4 w-4" /> {t("addPremise")}
      </button>
    </div>
  );
}

type Argument = { premises: string[]; conclusion: string };
const ARGUMENTS: { label: string; value: Argument }[] = [
  { label: "modus tollens", value: { premises: ["deployed -> tested", "!tested"], conclusion: "!deployed" } },
  { label: "affirming the consequent", value: { premises: ["rain -> wet", "wet"], conclusion: "rain" } },
  { label: "dilemma", value: { premises: ["a || b", "a -> c", "b -> c"], conclusion: "c" } },
  { label: "∀ / ∃", value: { premises: ["all x: admin(x) -> mfa(x)", "some x: admin(x)"], conclusion: "some x: mfa(x)" } },
  { label: "some … some …", value: { premises: ["some x: A(x) && B(x)", "some x: B(x) && C(x)"], conclusion: "some x: A(x) && C(x)" } },
];

function ArgumentTool() {
  const t = useTranslations("logicPlayground");
  const [arg, setArg] = useState(ARGUMENTS[1].value);
  const verdict = useMemo(() => {
    const premises = arg.premises.filter((p) => p.trim());
    if (!arg.conclusion.trim()) return null;
    try {
      const all = [...premises, arg.conclusion].map(parseExpr);
      if (all.some(hasQuantifiers)) {
        const w = worldCounterexample(all.slice(0, -1), all[all.length - 1]);
        return { kind: "world" as const, w };
      }
      const { exprs, vars, error } = readAll([...premises, arg.conclusion]);
      if (error) return { kind: "error" as const, error };
      const [ps, c] = [exprs.slice(0, -1), exprs[exprs.length - 1]];
      return { kind: "table" as const, env: counterexample(ps, c, boolDomains(vars)), vars, ps, c };
    } catch (e) {
      if (e instanceof ExprError) return { kind: "error" as const, error: e };
      throw e;
    }
  }, [arg]);
  return (
    <div className="space-y-5">
      <Samples items={ARGUMENTS} onPick={setArg} />
      <Premises list={arg.premises} onChange={(premises) => setArg({ ...arg, premises })} quantifiers />
      <div className="flex items-start gap-3">
        <span aria-hidden className="mt-2.5 text-2xl font-bold leading-none text-gold-600">
          ∴
        </span>
        <FormulaInput value={arg.conclusion} onChange={(conclusion) => setArg({ ...arg, conclusion })} label={t("conclusion")} placeholder={t("conclusion")} quantifiers />
      </div>
      {!verdict ? null : verdict.kind === "error" ? (
        <Problem error={verdict.error} />
      ) : verdict.kind === "world" ? (
        <p role="status" className={verdict.w ? bad : good}>
          {verdict.w ? t("invalid", { where: describeWorld(verdict.w) }) : t("noSmallCounterexample")}
        </p>
      ) : (
        <>
          <p role="status" className={verdict.env ? bad : good}>
            {verdict.env ? t("invalid", { where: envText(verdict.env) }) : t("valid")}
          </p>
          <FullTruthTable vars={verdict.vars} columns={[...verdict.ps, verdict.c]} />
        </>
      )}
    </div>
  );
}

const PROOFS: { label: string; value: Argument }[] = [
  { label: "p → r", value: { premises: ["p -> q", "q -> r"], conclusion: "p -> r" } },
  { label: "¬p", value: { premises: ["p -> q", "p -> !q"], conclusion: "!p" } },
  { label: "s", value: { premises: ["p || q", "!p", "q -> r && s"], conclusion: "s" } },
  { label: "¬(p ∧ ¬q)", value: { premises: ["p -> q"], conclusion: "!(p && !q)" } },
];

function ProofTool() {
  const t = useTranslations("logicPlayground");
  const [arg, setArg] = useState(PROOFS[0].value);
  const [steps, setSteps] = useState<ProofStep[]>([]);
  const change = (next: Argument) => {
    setArg(next);
    setSteps([]);
  };
  const premises = arg.premises.filter((p) => p.trim());
  const { exprs, vars, error } = readAll([...premises, arg.conclusion]);
  const env = !error && arg.conclusion.trim() ? counterexample(exprs.slice(0, -1), exprs[exprs.length - 1], boolDomains(vars)) : null;
  return (
    <div className="space-y-5">
      <Samples items={PROOFS} onPick={change} />
      <Premises list={arg.premises} onChange={(p) => change({ ...arg, premises: p })} />
      <div className="flex items-start gap-3">
        <span aria-hidden className="mt-2.5 text-2xl font-bold leading-none text-gold-600">
          ∴
        </span>
        <FormulaInput value={arg.conclusion} onChange={(conclusion) => change({ ...arg, conclusion })} label={t("conclusion")} placeholder={t("conclusion")} />
      </div>
      {error ? (
        <Problem error={error} />
      ) : !arg.conclusion.trim() ? null : env ? (
        <p role="status" className={bad}>
          {t("cantProve", { where: envText(env) })}
        </p>
      ) : (
        <ProofBoard key={JSON.stringify(arg)} premises={premises} goal={arg.conclusion} steps={steps} onChange={setSteps} />
      )}
    </div>
  );
}

const OBJECTS = ["ann", "bob", "cat", "dan"];
const START_STATEMENTS = ["all x: admin(x) -> mfa(x)", "some x: admin(x) && !mfa(x)", "all y: some x: reviews(x, y)", "some x: all y: reviews(x, y)"];

function WorldTool() {
  const t = useTranslations("logicPlayground");
  const message = useExprMessage();
  const [facts, setFacts] = useState<Facts>({ admin: ["ann"], mfa: ["ann", "bob"], reviews: ["ann>bob", "bob>cat", "cat>dan", "dan>ann"] });
  const [size, setSize] = useState(4);
  const [statements, setStatements] = useState(START_STATEMENTS);
  const objects = OBJECTS.slice(0, size);
  // Names used in statements appear in the world by themselves.
  const { props, rels } = useMemo(() => {
    const sig: Record<string, number> = { admin: 1, mfa: 1, reviews: 2 };
    for (const s of statements) {
      const { expr } = tryParse(s);
      if (!expr) continue;
      try {
        for (const [k, n] of Object.entries(signatureOf(expr))) sig[k] ??= n;
      } catch {
        // Reported next to the statement.
      }
    }
    return { props: Object.keys(sig).filter((k) => sig[k] === 1), rels: Object.keys(sig).filter((k) => sig[k] === 2) };
  }, [statements]);
  const world = makeWorld(objects, props, rels, facts);
  const judge = (s: string): boolean | ExprError | null => {
    if (!s.trim()) return null;
    try {
      return holds(parseExpr(s), world);
    } catch (e) {
      if (e instanceof ExprError) return e;
      throw e;
    }
  };
  return (
    <div className="space-y-6">
      <label className="flex items-center gap-2 text-sm font-semibold text-ink">
        {t("objects")}
        <input type="range" min={1} max={4} value={size} onChange={(e) => setSize(Number(e.target.value))} className="accent-forest-700" />
        <span className="font-mono">{size}</span>
      </label>
      <WorldEditor world={world} onChange={(f) => setFacts({ ...facts, ...f })} />
      <ul className="space-y-3">
        {statements.map((s, i) => {
          const v = judge(s);
          return (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-2 w-14 shrink-0 text-center text-lg">{typeof v === "boolean" ? <TruthValue value={v} /> : "·"}</span>
              <div className="min-w-0 flex-1">
                <FormulaInput value={s} onChange={(x) => setStatements(statements.map((y, j) => (j === i ? x : y)))} label={t("statement", { n: i + 1 })} quantifiers />
                {v instanceof ExprError && tryParse(s).expr ? <p className="text-xs text-warning">{message(v)}</p> : null}
              </div>
            </li>
          );
        })}
      </ul>
      <button type="button" disabled={statements.length >= 8} onClick={() => setStatements([...statements, ""])} className={smallBtn}>
        <Plus aria-hidden className="h-4 w-4" /> {t("addStatement")}
      </button>
    </div>
  );
}

const THREE = ["A", "B", "C"];
const TWO = ["A", "B"];

function VennTool() {
  const t = useTranslations("logicPlayground");
  const [three, setThree] = useState(true);
  const [f, setF] = useState("A && (B || C)");
  const sets = three ? THREE : TWO;
  const regions = useMemo(() => {
    try {
      const e = parseExpr(f);
      checkTypes(e, boolDomains(sets));
      return { list: vennRegions(sets, e), e, error: null };
    } catch (x) {
      if (x instanceof ExprError) return { list: [], e: null, error: x };
      throw x;
    }
  }, [f, sets]);
  // Sets are written with the same symbols: "and" is ∩, "or" is ∪, "not" is the complement.
  const setText = regions.e ? printExpr(regions.e).replace(/∧/g, "∩").replace(/∨/g, "∪").replace(/¬/g, "∁").replace(/⊕/g, "△") : null;
  return (
    <div className="space-y-5">
      <Samples items={["A && B", "A || B", "A && !B", "A ^ B", "A && (B || C)", "(A && B) || (A && C)", "!(A || B || C)"].map((s) => ({ label: s, value: s }))} onPick={setF} />
      <div className="flex flex-wrap items-start gap-4">
        <FormulaInput value={f} onChange={setF} label={t("setFormula")} />
        <label className="mt-2 flex items-center gap-2 text-sm font-semibold text-ink">
          <input type="checkbox" checked={three} onChange={(e) => setThree(e.target.checked)} className="accent-forest-700" /> {t("threeSets")}
        </label>
      </div>
      {regions.error ? <Problem error={regions.error} /> : <p className="font-mono text-lg font-semibold text-forest-900">{setText}</p>}
      <VennDiagram sets={sets} shaded={regions.list} />
    </div>
  );
}
