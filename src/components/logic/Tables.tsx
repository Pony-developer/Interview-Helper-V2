"use client";

import { useTranslations } from "next-intl";
import { Fragment, useMemo } from "react";
import { assignments, boolDomains, classify, columnValues, evaluate, parseExpr, printExpr, tableVars, type Expr } from "@/lib/logic";
import { CodeBlock, Key, Mark, Rich, str, tone, TruthValue, Why, type PlayProps } from "./parts";

const th = "border-b-2 border-forest-200 px-3 py-2 text-center font-mono text-sm font-semibold text-forest-900 whitespace-nowrap";
const td = "border-b border-paper-3 px-3 py-1 text-center";

/** A finished truth table: the playground's result. */
export function FullTruthTable({ vars, columns, mark }: { vars: string[]; columns: Expr[]; mark?: (row: number) => string }) {
  const rows = assignments(boolDomains(vars));
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-collapse">
        <thead>
          <tr>
            {vars.map((v) => (
              <th key={v} scope="col" className={th}>
                {v}
              </th>
            ))}
            {columns.map((c, i) => (
              <th key={i} scope="col" className={`${th} ${i === 0 ? "border-l-2 border-l-forest-200" : ""}`}>
                {printExpr(c)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((env, r) => (
            <tr key={r} className={mark?.(r) ?? "odd:bg-paper/60"}>
              {vars.map((v) => (
                <td key={v} className={td}>
                  <TruthValue value={env[v] === true} />
                </td>
              ))}
              {columns.map((c, i) => (
                <td key={i} className={`${td} ${i === 0 ? "border-l-2 border-l-forest-200" : ""}`}>
                  <TruthValue value={evaluate(c, env) === true} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const CLASSES = ["tautology", "contradiction", "contingent"] as const;

/** A truth table to fill in: every cell turns from empty to T to F when clicked. */
export function TruthTable({ section, value, set, result, reveal, disabled }: PlayProps<"truth-table">) {
  const t = useTranslations("course.logic");
  const tables = useMemo(
    () =>
      section.items.map((it) => {
        const vars = tableVars(it);
        return { it, vars, rows: assignments(boolDomains(vars)), given: (it.given ?? []).map((c) => ({ c, values: columnValues(c, vars) })), columns: it.columns.map((c) => ({ c, values: columnValues(c, vars) })) };
      }),
    [section],
  );
  return (
    <div className="space-y-8">
      {tables.map(({ it, vars, rows, given, columns }) => {
        const classOk = result(`${it.id}-class`);
        const right = it.classify ? classify(parseExpr(it.columns[it.columns.length - 1]), boolDomains(vars)) : null;
        const ids = [...columns.map((_, i) => `${it.id}-c${i + 1}`), ...(it.classify ? [`${it.id}-class`] : [])];
        const results = ids.map(result);
        const all = results.includes(undefined) ? undefined : results.every(Boolean);
        return (
          <div key={it.id}>
            {it.prompt ? (
              <p className="mb-3 leading-relaxed">
                <Rich text={it.prompt} />
              </p>
            ) : null}
            <div className="overflow-x-auto">
              <table className="border-collapse">
                <thead>
                  <tr>
                    {vars.map((v) => (
                      <th key={v} scope="col" className={th}>
                        {v}
                      </th>
                    ))}
                    {given.map(({ c }, i) => (
                      <th key={`g${i}`} scope="col" className={`${th} text-ink-muted`}>
                        {printExpr(parseExpr(c))}
                      </th>
                    ))}
                    {columns.map(({ c }, i) => (
                      <th key={i} scope="col" className={`${th} bg-gold-100/60`}>
                        <span className="inline-flex items-center gap-1.5">
                          {printExpr(parseExpr(c))} <Mark ok={result(`${it.id}-c${i + 1}`)} />
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((env, r) => (
                    <tr key={r}>
                      {vars.map((v) => (
                        <td key={v} className={td}>
                          <TruthValue value={env[v] === true} />
                        </td>
                      ))}
                      {given.map(({ values }, i) => (
                        <td key={`g${i}`} className={td}>
                          <TruthValue value={values[r]} />
                        </td>
                      ))}
                      {columns.map(({ c, values }, i) => {
                        const cid = `${it.id}-c${i + 1}`;
                        const column = Array.isArray(value[cid]) ? (value[cid] as (boolean | null)[]) : [];
                        const v = column[r] ?? null;
                        const ok = result(cid);
                        const wrong = reveal && ok === false && v !== values[r];
                        return (
                          <td key={i} className={`${td} bg-gold-100/25`}>
                            <button
                              type="button"
                              disabled={disabled}
                              aria-label={t("cell", { row: r + 1, column: printExpr(parseExpr(c)), value: v === null ? t("blank") : v ? t("true") : t("false") })}
                              onClick={() => set(cid, rows.map((_, k) => (k === r ? v !== true : (column[k] ?? null))))}
                              className={`h-8 w-10 rounded-lg border-2 font-mono font-bold transition ${wrong ? "border-danger bg-danger-soft" : ok ? "border-success bg-success-soft" : "border-forest-600/30 bg-white hover:border-forest-700"} ${v === true ? "text-success" : "text-danger"}`}
                            >
                              {v === null ? <span className="text-ink-soft">·</span> : v ? "T" : "F"}
                            </button>
                            {wrong ? <span className="ml-1 font-mono text-sm font-bold text-gold-800">{values[r] ? "T" : "F"}</span> : null}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {it.classify ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold text-forest-900">{printExpr(parseExpr(it.columns[it.columns.length - 1]))}</span>
                <span role="radiogroup" aria-label={t("classify")} className="flex flex-wrap gap-2">
                  {CLASSES.map((c) => {
                    const on = value[`${it.id}-class`] === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        disabled={disabled}
                        onClick={() => set(`${it.id}-class`, on ? null : c)}
                        className={`rounded-full px-3 py-1 pointer-coarse:min-h-10 text-sm font-medium ring-1 transition ${on ? (classOk === undefined ? "bg-forest-700 text-white ring-forest-700" : classOk ? "bg-success text-white ring-success" : "bg-danger text-white ring-danger") : "bg-white text-ink ring-paper-3 hover:ring-forest-600"}`}
                      >
                        {t(`classes.${c}`)}
                      </button>
                    );
                  })}
                </span>
                <Mark ok={classOk} />
                {reveal && classOk === false && right ? <Key>{t(`classes.${right}`)}</Key> : null}
              </div>
            ) : null}
            <Why text={it.why} ok={all} reveal={reveal} />
          </div>
        );
      })}
    </div>
  );
}

/** A table with cells to type or choose: traces, decision tables, probabilities. */
export function BlankTable({ section, value, set, result, reveal, disabled }: PlayProps<"table">) {
  const t = useTranslations("course.logic");
  const checked = section.cells.flatMap((row) => row.flatMap((cell) => cell.flatMap((p) => (p.type === "blank" ? [result(p.blank.id)] : []))));
  return (
    <div>
      {section.code ? <CodeBlock>{section.code}</CodeBlock> : null}
      <div className="overflow-x-auto rounded-2xl ring-1 ring-paper-3">
        <table className="w-full border-collapse text-[0.95rem]">
          <thead>
            <tr className="bg-forest-800 text-left text-white">
              {section.columns.map((c, i) => (
                <th key={i} scope="col" className="px-3 py-2 text-sm font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.cells.map((row, r) => (
              <tr key={r} className="border-t border-paper-3 odd:bg-paper/50">
                {row.map((cell, c) => (
                  <td key={c} className="px-3 py-2 align-middle">
                    {cell.map((p, i) => {
                      if (p.type === "text") return <Rich key={i} text={p.text} />;
                      const { blank } = p;
                      const ok = result(blank.id);
                      const v = str(value[blank.id]);
                      const label = t("tableCell", { row: r + 1, column: section.columns[c] || String(c + 1) });
                      return (
                        <Fragment key={i}>
                          {blank.options ? (
                            <select aria-label={label} value={v} disabled={disabled} onChange={(e) => set(blank.id, e.target.value || null)} className={`max-w-full rounded-md border-b-2 px-1.5 py-1 font-medium outline-none ${tone(ok)}`}>
                              <option value="">…</option>
                              {blank.options.map((o) => (
                                <option key={o} value={o}>
                                  {o}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              aria-label={label}
                              value={v}
                              disabled={disabled}
                              autoComplete="off"
                              autoCapitalize="off"
                              spellCheck={false}
                              onChange={(e) => set(blank.id, e.target.value)}
                              style={{ width: `${Math.min(Math.max(5, blank.answers[0].length + 3, v.length + 1), 26)}ch` }}
                              className={`rounded-md border-b-2 px-1.5 py-0.5 font-mono text-[0.92rem] outline-none ${tone(ok)}`}
                            />
                          )}
                          {reveal && ok === false ? <Key>{blank.answers[0]}</Key> : null}
                        </Fragment>
                      );
                    })}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Why text={section.why} ok={checked.includes(undefined) ? undefined : checked.every(Boolean)} reveal={reveal} />
    </div>
  );
}
