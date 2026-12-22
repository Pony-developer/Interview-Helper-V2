"use client";

import { ArrowDown, ArrowUp, Check, FlaskConical, RotateCcw, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { seededShuffle } from "@/lib/english";
import { probeFits, replayBisect, type ItemOf, type Trial } from "@/lib/logic";
import { Key, mainBtn, Mark, Numbered, Rich, smallBtn, tone, Why, type PlayProps } from "./parts";

/**
 * A logic grid: a cell turns from empty to ✗ to ✓. Around a ✓ the rest of its row and column is crossed out
 * lightly. The clues can be ticked off.
 */
export function Grid({ section, value, set, result, reveal, disabled }: PlayProps<"grid">) {
  const t = useTranslations("course.logic");
  const [used, setUsed] = useState<number[]>([]);
  const [rows, ...others] = section.categories;
  const marks = (r: number) => (value[`row-${r + 1}`] ?? {}) as Record<string, "o" | "x">;
  const allResults = rows.items.map((_, r) => result(`row-${r + 1}`));
  return (
    <div className="space-y-5">
      {section.story ? (
        <p className="leading-relaxed">
          <Rich text={section.story} />
        </p>
      ) : null}
      <ol className="space-y-1">
        {section.clues.map((c, i) => (
          <li key={i}>
            <button
              type="button"
              aria-pressed={used.includes(i)}
              onClick={() => setUsed((u) => (u.includes(i) ? u.filter((x) => x !== i) : [...u, i]))}
              className={`flex w-full gap-3 rounded-lg px-2 py-1 text-left leading-relaxed transition hover:bg-paper-2 ${used.includes(i) ? "text-ink-soft line-through" : "text-ink"}`}
            >
              <span aria-hidden className="w-5 shrink-0 text-right font-mono text-sm font-bold text-forest-700">
                {i + 1}
              </span>
              <span>
                <Rich text={c.text} />
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-0">
          <thead>
            <tr>
              <th />
              {others.map((c) => (
                <th key={c.id} colSpan={c.items.length} scope="colgroup" className="border-l-4 border-white bg-forest-800 px-2 py-1 text-sm font-bold text-white">
                  {c.label}
                </th>
              ))}
              <th />
            </tr>
            <tr>
              <th scope="col" className="px-2 text-left text-sm font-bold text-forest-800">
                {rows.label}
              </th>
              {others.flatMap((c) =>
                c.items.map((x, i) => (
                  <th key={`${c.id}${i}`} scope="col" className={`bg-forest-50 px-1.5 py-1.5 text-xs font-semibold text-forest-900 ${i === 0 ? "border-l-4 border-white" : ""}`}>
                    {x}
                  </th>
                )),
              )}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.items.map((name, r) => {
              const ok = result(`row-${r + 1}`);
              return (
                <tr key={name}>
                  <th scope="row" className="whitespace-nowrap px-2 py-1 text-left font-semibold text-ink">
                    {name}
                  </th>
                  {others.flatMap((c, ci) =>
                    c.items.map((x, i) => {
                      const key = `${c.id}:${i}`;
                      const v = marks(r)[key];
                      const implied = !v && (c.items.some((_, k) => marks(r)[`${c.id}:${k}`] === "o") || rows.items.some((_, k) => marks(k)[key] === "o"));
                      const answer = reveal && ok === false && section.solution[r][ci] === i;
                      return (
                        <td key={key} className={`p-0.5 text-center ${i === 0 ? "border-l-4 border-white" : ""}`}>
                          <button
                            type="button"
                            disabled={disabled}
                            aria-label={`${name}, ${x}: ${v === "o" ? t("grid.yes") : v === "x" ? t("grid.no") : t("blank")}`}
                            onClick={() => {
                              const next = { ...marks(r) };
                              if (!v) next[key] = "x";
                              else if (v === "x") next[key] = "o";
                              else delete next[key];
                              set(`row-${r + 1}`, next);
                            }}
                            className={`flex h-9 w-full min-w-11 items-center justify-center rounded-md border transition ${answer ? "border-gold-600 bg-gold-100 ring-2 ring-gold-500" : "border-paper-3 bg-white hover:border-forest-600"} ${v === "o" ? "bg-success-soft text-success" : v === "x" ? "text-danger" : "text-ink-soft/40"}`}
                          >
                            {v === "o" ? <Check aria-hidden className="h-5 w-5" strokeWidth={3} /> : v === "x" || implied ? <X aria-hidden className="h-4 w-4" /> : null}
                          </button>
                        </td>
                      );
                    }),
                  )}
                  <td className="pl-2">
                    <Mark ok={ok} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-soft">{t("grid.how")}</p>
      <Why text={section.why} ok={allResults.includes(undefined) ? undefined : allResults.every(Boolean)} reveal={reveal} />
    </div>
  );
}

/** Lines put in order: click a line to add it, move it with the arrows. Some lines may not belong. */
export function Order({ section, value, set, result, reveal, disabled }: PlayProps<"order">) {
  const t = useTranslations("course.logic");
  const pools = useMemo(
    () => Object.fromEntries(section.items.map((it) => [it.id, seededShuffle([...it.lines, ...(it.extra ?? [])].map((_, i) => i), `${section.id}:${it.id}`)])),
    [section],
  );
  return (
    <div className="space-y-9">
      {section.items.map((it) => {
        const all = [...it.lines, ...(it.extra ?? [])];
        const placed = Array.isArray(value[it.id]) ? (value[it.id] as number[]) : [];
        const pool = pools[it.id].filter((i) => !placed.includes(i));
        const ok = result(it.id);
        const line = it.code ? "whitespace-pre font-mono text-[0.85rem]" : "text-[0.95rem] leading-snug";
        const put = (next: number[]) => set(it.id, next.length ? next : null);
        const show = (s: string) => (it.code ? s : <Rich text={s} />);
        const swap = (k: number, d: -1 | 1) => {
          const next = [...placed];
          [next[k], next[k + d]] = [next[k + d], next[k]];
          put(next);
        };
        return (
          <div key={it.id}>
            {it.prompt ? (
              <p className="mb-3 leading-relaxed">
                <Rich text={it.prompt} />
              </p>
            ) : null}
            <ol aria-label={t("order.yours")} className={`min-h-14 space-y-1 rounded-2xl border-2 border-dashed p-2 ${tone(ok)}`}>
              {placed.length === 0 ? <li className="px-2 py-1.5 text-sm text-ink-soft">{t("order.empty")}</li> : null}
              {placed.map((i, k) => (
                <li key={i} className="flex items-center gap-2 rounded-lg bg-white px-2 py-1 text-ink shadow-sm">
                  <span aria-hidden className="w-5 shrink-0 text-right font-mono text-xs font-bold text-forest-700">
                    {k + 1}
                  </span>
                  <span className={`min-w-0 flex-1 overflow-x-auto ${line}`}>{show(all[i])}</span>
                  <span className="flex shrink-0">
                    <button type="button" aria-label={t("order.up", { n: k + 1 })} disabled={disabled || k === 0} onClick={() => swap(k, -1)} className="rounded p-1 text-ink-soft hover:bg-paper-2 disabled:opacity-30">
                      <ArrowUp aria-hidden className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={t("order.down", { n: k + 1 })} disabled={disabled || k === placed.length - 1} onClick={() => swap(k, 1)} className="rounded p-1 text-ink-soft hover:bg-paper-2 disabled:opacity-30">
                      <ArrowDown aria-hidden className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={t("order.remove", { n: k + 1 })} disabled={disabled} onClick={() => put(placed.filter((_, j) => j !== k))} className="rounded p-1 text-ink-soft hover:bg-paper-2">
                      <X aria-hidden className="h-4 w-4" />
                    </button>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-2 flex items-center gap-2">
              <Mark ok={ok} />
            </div>
            <ul aria-label={t("order.pool")} className="mt-2 space-y-1.5">
              {pool.map((i) => (
                <li key={i}>
                  <button type="button" disabled={disabled} onClick={() => put([...placed, i])} className={`w-full overflow-x-auto rounded-lg bg-paper-2 px-3 py-1.5 text-left text-ink ring-1 ring-paper-3 transition hover:bg-gold-100 hover:ring-gold-500 ${line}`}>
                    {show(all[i])}
                  </button>
                </li>
              ))}
            </ul>
            {it.extra?.length ? <p className="mt-2 text-xs text-ink-soft">{t("order.extra")}</p> : null}
            {reveal && ok === false ? (
              <ol className="mt-3 space-y-0.5 rounded-xl bg-gold-100 px-4 py-2 text-gold-800">
                {it.lines.map((l, i) => (
                  <li key={i} className={line}>
                    {it.code ? l : <>{i + 1}. <Rich text={l} /></>}
                  </li>
                ))}
              </ol>
            ) : null}
            <Why text={it.why} ok={ok} reveal={reveal} />
          </div>
        );
      })}
    </div>
  );
}

type BisectValue = { tests?: number[]; answer?: number };

/** A row of candidates and a small number of tests. */
export function Bisect({ section, value, set, result, reveal, disabled }: PlayProps<"bisect">) {
  const t = useTranslations("course.logic");
  return (
    <ol className="space-y-9">
      {section.items.map((it, n) => {
        const ok = result(it.id);
        const v = (value[it.id] ?? {}) as BisectValue;
        const tests = v.tests ?? [];
        const { lo, hi, answers } = replayBisect(it.total, tests);
        const left = it.budget - tests.length;
        const last = answers.at(-1);
        const found = lo === hi;
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="mb-3 leading-relaxed">
              <Rich text={it.prompt} />
            </p>
            <div className="flex flex-wrap gap-1">
              {Array.from({ length: it.total }, (_, i) => i + 1).map((k) => {
                const tested = tests.includes(k);
                const good = k < lo;
                const bad = k > hi || (k === hi && (hi < it.total || found));
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={disabled || tested || left <= 0 || v.answer !== undefined}
                    aria-label={`${it.unit} ${k}${good ? `, ${it.good}` : bad ? `, ${it.bad}` : ""}`}
                    onClick={() => set(it.id, { tests: [...tests, k] })}
                    className={`h-8 w-9 rounded-md font-mono text-xs font-semibold ring-1 transition disabled:cursor-default ${tested ? "ring-2 ring-forest-950" : "ring-paper-3"} ${good ? "bg-success-soft text-success" : bad ? "bg-danger-soft text-danger" : "bg-white text-ink enabled:hover:bg-gold-100"}`}
                  >
                    {k}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full bg-paper-2 px-3 py-1 font-semibold text-ink">{t("bisect.left", { left, budget: it.budget })}</span>
              <span role="status" className="text-ink-muted">
                {last ? `${it.unit} ${last.at}: ${last.bad ? it.bad : it.good}. ` : ""}
                {found ? "" : t("bisect.range", { lo, hi, count: hi - lo + 1 })}
              </span>
              {found && v.answer === undefined ? (
                <button type="button" disabled={disabled} onClick={() => set(it.id, { tests, answer: lo })} className={mainBtn}>
                  {t("bisect.report", { unit: it.unit, n: lo })}
                </button>
              ) : null}
              {v.answer !== undefined ? <span className="font-semibold text-forest-800">{t("bisect.reported", { unit: it.unit, n: v.answer })}</span> : null}
              {tests.length ? (
                <button type="button" disabled={disabled} onClick={() => set(it.id, null)} className={smallBtn}>
                  <RotateCcw aria-hidden className="h-3.5 w-3.5" /> {t("bisect.again")}
                </button>
              ) : null}
              <Mark ok={ok} />
            </div>
            {left <= 0 && !found ? <p className="mt-2 text-sm text-danger">{t("bisect.spent", { count: hi - lo + 1 })}</p> : null}
            <Why text={it.why} ok={ok} reveal={reveal} />
          </Numbered>
        );
      })}
    </ol>
  );
}

/** A hidden rule: test numbers against it, then choose what it is. Refuting tests are part of the task. */
export function Probe({ section, value, set, result, reveal, disabled }: PlayProps<"probe">) {
  return (
    <ol className="space-y-9">
      {section.items.map((it, n) => (
        <Numbered key={it.id} n={n + 1}>
          <ProbeItem it={it} value={(value[it.id] ?? {}) as Trial} set={(v) => set(it.id, v)} ok={result(it.id)} reveal={reveal} disabled={disabled} />
        </Numbered>
      ))}
    </ol>
  );
}

function ProbeItem({ it, value, set, ok, reveal, disabled }: { it: ItemOf<"probe">; value: Trial; set: (v: Trial) => void; ok: boolean | undefined; reveal: boolean; disabled?: boolean }) {
  const t = useTranslations("course.logic");
  const [draft, setDraft] = useState<string[]>(it.vars.map(() => ""));
  const tests = value.tests ?? [];
  const numbers = draft.map((d) => (d.trim() === "" ? NaN : Number(d)));
  const ready = numbers.every((x) => Number.isInteger(x) && x >= it.range[0] && x <= it.range[1]);
  const needed = Math.max(0, (it.minNo ?? 1) - tests.filter((x) => !probeFits(it, x)).length);
  const row = (x: number[], key: string) => {
    const fits = probeFits(it, x);
    return (
      <li key={key} className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-sm font-semibold ${fits ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
        {x.join(", ")}
        {fits ? <Check aria-label={t("probe.fits")} className="h-4 w-4" /> : <X aria-label={t("probe.fails")} className="h-4 w-4" />}
      </li>
    );
  };
  return (
    <div>
      <p className="mb-3 leading-relaxed">
        <Rich text={it.prompt} />
      </p>
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready && !disabled) set({ ...value, tests: [...tests, numbers] });
        }}
      >
        {it.vars.map((v, i) => (
          <label key={v} className="flex items-center gap-1.5 font-mono text-sm font-semibold text-forest-900">
            {v}
            <input
              type="number"
              min={it.range[0]}
              max={it.range[1]}
              value={draft[i]}
              disabled={disabled}
              onChange={(e) => setDraft(draft.map((d, k) => (k === i ? e.target.value : d)))}
              className="w-20 rounded-lg border border-forest-600/40 bg-white px-2 py-1.5 outline-none focus:border-forest-700"
            />
          </label>
        ))}
        <button type="submit" disabled={!ready || disabled} className={mainBtn}>
          <FlaskConical aria-hidden className="h-4 w-4" /> {t("probe.test")}
        </button>
        <span className="text-xs text-ink-soft">{t("probe.range", { min: it.range[0], max: it.range[1] })}</span>
      </form>
      <ul aria-label={t("probe.results")} className="my-3 flex flex-wrap gap-1.5">
        {row(it.first, "first")}
        {tests.map((x, i) => row(x, String(i)))}
      </ul>
      <p className={`mb-2 text-sm font-semibold ${needed ? "text-gold-800" : "text-ink"}`}>{needed ? t("probe.needNo", { count: needed }) : t("probe.choose")}</p>
      <div role="radiogroup" aria-label={t("probe.choose")} className="space-y-1.5">
        {it.options.map((o, i) => {
          const on = value.answer === i;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={disabled}
              onClick={() => set({ ...value, answer: on ? null : i })}
              className={`block w-full rounded-xl border-2 px-3 py-1.5 text-left text-[0.95rem] text-ink transition ${on ? (ok === undefined ? "border-forest-700 bg-forest-50" : tone(ok)) : "border-paper-3 bg-white hover:border-forest-600"}`}
            >
              <Rich text={o} />
            </button>
          );
        })}
      </div>
      <p className="mt-2">
        <Mark ok={ok} /> {reveal && ok === false ? <Key>{it.options[it.answer]}</Key> : null}
      </p>
      <Why text={it.why} ok={ok} reveal={reveal} />
    </div>
  );
}
