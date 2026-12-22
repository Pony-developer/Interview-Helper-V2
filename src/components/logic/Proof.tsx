"use client";

import { Plus, Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { checkProof, parseExpr, printExpr, refCount, RULE_FORMS, RULE_IDS, type ProofLine, type ProofStep, type RuleId } from "@/lib/logic";
import { Legend } from "./Formulas";
import { FormulaInput, mainBtn, Mark, Numbered, Rich, smallBtn, tone, useExprMessage, Why, type PlayProps } from "./parts";

const GROUPS: ["infer" | "law" | "scope", RuleId[]][] = [
  ["infer", ["mp", "mt", "hs", "ds", "simp", "conj", "add", "cases", "cd", "res", "contra", "bi"]],
  ["law", ["dn", "dem", "cp3", "impl", "comm", "assoc", "dist", "exp", "idem"]],
  ["scope", ["assume", "cp", "raa"]],
];

function StepMessage({ line }: { line: ProofLine }) {
  const t = useTranslations("course.logic");
  const message = useExprMessage();
  if (!line.problem) return null;
  return <>{line.problem === "parse" && line.error ? message(line.error) : t(`proof.problems.${line.problem}`, { needs: line.needs ?? 0 })}</>;
}

function Lines({ premises, steps, lines, picked, onPick, disabled }: { premises: number; steps: ProofStep[]; lines: ProofLine[]; picked?: number[]; onPick?: (n: number) => void; disabled?: boolean }) {
  const t = useTranslations("course.logic");
  return (
    <ol className="divide-y divide-paper-3 overflow-hidden rounded-2xl ring-1 ring-paper-3">
      {lines.map((l) => {
        const step = l.n > premises ? steps[l.n - premises - 1] : null;
        const on = picked?.includes(l.n);
        return (
          <li key={l.n} className={`flex items-center gap-3 px-3 py-1.5 ${step ? "bg-white" : "bg-forest-50"}`}>
            <button
              type="button"
              disabled={disabled || !onPick}
              aria-pressed={onPick ? !!on : undefined}
              aria-label={t("proof.cite", { n: l.n })}
              onClick={() => onPick?.(l.n)}
              className={`h-7 w-8 shrink-0 rounded-lg font-mono text-sm font-bold transition ${on ? "bg-gold-500 text-forest-950" : "bg-paper-2 text-forest-800 enabled:hover:bg-gold-100"}`}
            >
              {l.n}
            </button>
            <span className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[0.95rem] text-ink">
              {/* A bar for every open assumption, as in Fitch-style proofs. */}
              {Array.from({ length: l.depth }, (_, i) => (
                <span key={i} aria-hidden className="mr-3 inline-block h-5 border-l-2 border-gold-500 align-middle" />
              ))}
              {l.expr ? printExpr(l.expr) : step?.f}
            </span>
            <span className="shrink-0 text-right text-xs text-ink-soft">{step ? `${t(`rules.${step.rule as RuleId}`)}${step.refs.length ? ` ${step.refs.join(", ")}` : ""}` : t("proof.premise")}</span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * A proof built line by line: write the next line, choose the rule, click the numbers of the lines it uses.
 * A step that doesn't follow isn't added, and the learner sees why.
 */
export function ProofBoard({ premises, goal, steps, onChange, allowed, disabled }: { premises: string[]; goal: string; steps: ProofStep[]; onChange: (steps: ProofStep[]) => void; allowed?: string[]; disabled?: boolean }) {
  const t = useTranslations("course.logic");
  const [f, setF] = useState("");
  const [rule, setRule] = useState<RuleId | "">("");
  const [refs, setRefs] = useState<number[]>([]);
  const [failed, setFailed] = useState<ProofLine | null>(null);
  const run = checkProof(premises, goal, steps, allowed);
  const offered = (allowed as RuleId[] | undefined) ?? RULE_IDS;

  function add() {
    if (!rule) return;
    const needsRefs = refCount(rule) > 0;
    const step: ProofStep = { f, rule, refs: needsRefs ? refs : [] };
    const line = checkProof(premises, goal, [...steps, step], allowed).lines.at(-1)!;
    if (line.problem) return setFailed(line);
    onChange([...steps, step]);
    setF("");
    setRefs([]);
    setFailed(null);
  }

  return (
    <div className="space-y-3">
      <Lines
        premises={premises.length}
        steps={steps}
        lines={run.lines}
        picked={refs}
        disabled={disabled}
        onPick={(n) => {
          setRefs((r) => (r.includes(n) ? r.filter((x) => x !== n) : [...r, n]));
          setFailed(null);
        }}
      />
      <p className={`rounded-xl px-3 py-2 text-sm ${run.done ? "bg-success-soft font-semibold text-success" : "bg-paper-2 text-ink"}`}>
        {run.done ? t("proof.done") : t("proof.goal")} <code className="font-mono font-bold">{printExpr(parseExpr(goal))}</code>
        {!run.done && run.open > 0 ? <span className="text-gold-800"> · {t("proof.open", { count: run.open })}</span> : null}
      </p>
      {run.done ? null : (
        <div className="rounded-2xl bg-paper p-3 ring-1 ring-paper-3">
          <div className="flex flex-col gap-2">
            <FormulaInput
              value={f}
              onChange={(v) => {
                setF(v);
                setFailed(null);
              }}
              label={t("proof.next", { n: run.lines.length + 1 })}
              placeholder={t("proof.next", { n: run.lines.length + 1 })}
              onEnter={add}
              disabled={disabled}
            />
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={t("proof.rule")}
                value={rule}
                disabled={disabled}
                onChange={(e) => {
                  setRule(e.target.value as RuleId);
                  setFailed(null);
                }}
                className="min-w-0 max-w-full flex-1 rounded-xl border border-forest-600/40 bg-white px-2 py-2 text-sm"
              >
                <option value="">{t("proof.rule")}</option>
                {GROUPS.map(([g, ids]) => {
                  const shown = ids.filter((r) => offered.includes(r));
                  return shown.length ? (
                    <optgroup key={g} label={t(`proof.groups.${g}`)}>
                      {shown.map((r) => (
                        <option key={r} value={r}>
                          {t(`rules.${r}`)}: {RULE_FORMS[r]}
                        </option>
                      ))}
                    </optgroup>
                  ) : null;
                })}
              </select>
              <span className="text-sm text-ink-muted">{rule && refCount(rule) === 0 ? null : refs.length ? t("proof.from", { lines: refs.join(", ") }) : t("proof.pick")}</span>
              <button type="button" onClick={add} disabled={disabled || !rule || !f.trim()} className={mainBtn}>
                <Plus aria-hidden className="h-4 w-4" /> {t("proof.add")}
              </button>
            </div>
          </div>
          {failed ? (
            <p role="alert" className="mt-2 text-sm text-danger">
              <StepMessage line={failed} />
            </p>
          ) : null}
        </div>
      )}
      {steps.length ? (
        <button type="button" onClick={() => onChange(steps.slice(0, -1))} disabled={disabled} className={smallBtn}>
          <Undo2 aria-hidden className="h-4 w-4" /> {t("proof.undo")}
        </button>
      ) : null}
    </div>
  );
}

export function Proof({ section, value, set, result, reveal, disabled }: PlayProps<"proof">) {
  const t = useTranslations("course.logic");
  return (
    <ol className="space-y-10">
      {section.items.map((it, n) => {
        const ok = result(it.id);
        const steps = Array.isArray(value[it.id]) ? (value[it.id] as ProofStep[]) : [];
        return (
          <Numbered key={it.id} n={n + 1}>
            {it.prompt ? (
              <p className="mb-2 leading-relaxed">
                <Rich text={it.prompt} /> <Mark ok={ok} />
              </p>
            ) : null}
            {it.names ? <Legend names={it.names} /> : null}
            <div className={ok === undefined ? "" : `rounded-2xl border-2 p-2 ${tone(ok)}`}>
              <ProofBoard premises={it.premises} goal={it.goal} steps={steps} onChange={(s) => set(it.id, s.length ? s : null)} allowed={it.rules} disabled={disabled} />
            </div>
            {reveal && ok === false ? (
              <div className="mt-3">
                <p className="mb-1.5 text-sm font-semibold text-gold-800">{t("proof.solution")}</p>
                <Lines premises={it.premises.length} steps={it.solution} lines={checkProof(it.premises, it.goal, it.solution).lines} />
              </div>
            ) : null}
            <Why text={it.why} ok={ok} reveal={reveal} />
          </Numbered>
        );
      })}
    </ol>
  );
}
