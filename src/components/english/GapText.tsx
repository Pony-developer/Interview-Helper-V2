"use client";

import { useTranslations } from "next-intl";
import { Fragment, useMemo, useState, type ReactNode } from "react";
import { gapsOf, seededShuffle, type Gap, type Segment } from "@/lib/english";
import { GapInput, Key, Mark, rich, str, tone, type PlayProps } from "./parts";

type Layout = "text" | "lines" | "letter" | "dialogue";

/** Splits segments into lines, keeping the gaps where they are. */
function toLines(segments: Segment[]): Segment[][] {
  const lines: Segment[][] = [[]];
  for (const s of segments) {
    if (s.type === "gap") {
      lines[lines.length - 1].push(s);
      continue;
    }
    s.text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ type: "text", text: part });
    });
  }
  return lines;
}

function Inline({ line, gap }: { line: Segment[]; gap: (g: Gap) => ReactNode }) {
  return (
    <>
      {line.map((s, i) => (
        <Fragment key={i}>{s.type === "text" ? rich(s.text) : gap(s.gap)}</Fragment>
      ))}
    </>
  );
}

/** Lays out a gap text as running text, numbered lines, a letter or a dialogue. */
export function GapLayout({ segments, layout = "text", gap }: { segments: Segment[]; layout?: Layout; gap: (g: Gap) => ReactNode }) {
  const lines = toLines(segments);
  const lead = "leading-[2.4]";
  if (layout === "lines") {
    let n = 0;
    return (
      <ol className={`space-y-1 ${lead}`}>
        {lines
          .filter((l) => l.length)
          .map((line, i) => (
            <li key={i} className="flex items-baseline gap-3">
              <span aria-hidden className="w-6 shrink-0 text-right font-mono text-sm font-bold text-forest-700">
                {++n}
              </span>
              <span className="min-w-0 flex-1">
                <Inline line={line} gap={gap} />
              </span>
            </li>
          ))}
      </ol>
    );
  }
  if (layout === "dialogue") {
    return (
      <div className={`grid grid-cols-[auto_1fr] gap-x-4 ${lead}`}>
        {lines
          .filter((l) => l.length)
          .map((line, i) => {
            const first = line[0];
            const m = first?.type === "text" ? first.text.match(/^\s*([^:]{1,20}):\s*/) : null;
            const rest = m && first.type === "text" ? [{ type: "text" as const, text: first.text.slice(m[0].length) }, ...line.slice(1)] : line;
            return (
              <Fragment key={i}>
                <span className="font-bold text-forest-800">{m ? `${m[1]}:` : ""}</span>
                <span>
                  <Inline line={rest} gap={gap} />
                </span>
              </Fragment>
            );
          })}
      </div>
    );
  }
  const paragraphs: Segment[][][] = [[]];
  for (const line of lines) {
    if (line.length === 0) paragraphs.push([]);
    else paragraphs[paragraphs.length - 1].push(line);
  }
  const body = (
    <div className={`space-y-3 ${lead}`}>
      {paragraphs
        .filter((p) => p.length)
        .map((p, i) => (
          <p key={i}>
            {p.map((line, j) => (
              <Fragment key={j}>
                {j > 0 ? <br /> : null}
                <Inline line={line} gap={gap} />
              </Fragment>
            ))}
          </p>
        ))}
    </div>
  );
  if (layout !== "letter") return body;
  return (
    <div className="relative rounded-xl border border-paper-3 bg-[repeating-linear-gradient(transparent,transparent_2.35rem,var(--color-paper-3)_2.4rem)] px-6 py-5 font-serif text-[1.05rem] shadow-inner">
      {body}
    </div>
  );
}

export function Cloze({ section, value, set, result, reveal, disabled }: PlayProps<"cloze">) {
  const t = useTranslations("course.english");
  return (
    <GapLayout
      segments={section.segments}
      layout={section.layout}
      gap={(g) => (
        <GapInput
          gap={g}
          value={str(value[g.id])}
          onChange={(v) => set(g.id, v)}
          ok={result(g.id)}
          reveal={reveal}
          label={t("gap", { n: g.id })}
          disabled={disabled}
        />
      )}
    />
  );
}

export function PickWord({ section, value, set, result, reveal, disabled }: PlayProps<"pick-word">) {
  const t = useTranslations("course.english");
  return (
    <GapLayout
      segments={section.segments}
      layout={section.layout}
      gap={(g) => {
        const ok = result(g.id);
        const chosen = str(value[g.id]);
        return (
          <span role="radiogroup" aria-label={t("gap", { n: g.id })} className="inline-flex flex-wrap items-baseline gap-1 align-baseline">
            {g.options!.map((o, i) => {
              const on = chosen === o;
              return (
                <Fragment key={o}>
                  {i > 0 ? <span className="text-ink-soft">/</span> : null}
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => set(g.id, on ? "" : o)}
                    className={`rounded-md px-1.5 py-0.5 font-semibold italic transition-colors ${
                      on
                        ? ok === undefined
                          ? "bg-forest-700 text-white underline decoration-gold-400 decoration-2 underline-offset-4"
                          : ok
                            ? "bg-success text-white"
                            : "bg-danger text-white"
                        : "text-forest-800 hover:bg-forest-100"
                    }`}
                  >
                    {o}
                  </button>
                </Fragment>
              );
            })}
            {chosen ? <Mark ok={ok} /> : null}
            {reveal && ok === false ? <Key>{g.answers[0]}</Key> : null}
          </span>
        );
      }}
    />
  );
}

/**
 * Gaps filled from a bank: pick a word, then a gap (or the other way round), or drag the word onto the gap.
 * A filled gap empties when it is clicked again.
 */
export function WordBank({ section, value, set, result, reveal, disabled }: PlayProps<"word-bank">) {
  const t = useTranslations("course.english");
  const [picked, setPicked] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const gaps = useMemo(() => gapsOf(section.segments), [section.segments]);

  const bank = useMemo(() => {
    const words = [...gaps.map((g) => g.answers[0]), ...(section.extra ?? [])];
    const list = section.reuse ? [...new Set(words)] : words;
    return seededShuffle(list, section.id);
  }, [gaps, section.extra, section.reuse, section.id]);

  // Without reuse, each copy of a word in the bank can be placed once.
  const used = new Map<string, number>();
  for (const g of gaps) {
    const v = str(value[g.id]);
    if (v) used.set(v, (used.get(v) ?? 0) + 1);
  }
  const seen = new Map<string, number>();
  const chips = bank.map((w) => {
    const k = (seen.get(w) ?? 0) + 1;
    seen.set(w, k);
    return { word: w, spent: !section.reuse && k <= (used.get(w) ?? 0) };
  });

  function place(gapId: string, word: string) {
    set(gapId, word);
    setPicked(null);
    setTarget(null);
  }

  function clickWord(word: string) {
    if (disabled) return;
    if (target) place(target, word);
    else setPicked(picked === word ? null : word);
  }

  function clickGap(gapId: string) {
    if (disabled) return;
    if (str(value[gapId])) {
      set(gapId, "");
      return;
    }
    if (picked) place(gapId, picked);
    else setTarget(target === gapId ? null : gapId);
  }

  return (
    <div className="space-y-4">
      <div role="group" aria-label={t("bank")} className="flex flex-wrap gap-2 rounded-2xl bg-paper-2 p-3">
        {chips.map((c, i) => (
          <button
            key={i}
            type="button"
            draggable={!c.spent && !disabled}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", c.word)}
            disabled={c.spent || disabled}
            aria-pressed={picked === c.word}
            onClick={() => clickWord(c.word)}
            className={`rounded-lg px-3 py-1.5 font-semibold shadow-sm transition ${
              c.spent ? "bg-paper-3 text-ink-soft line-through opacity-60" : picked === c.word ? "bg-forest-700 text-white" : "bg-white text-forest-800 ring-1 ring-forest-200 hover:ring-forest-600"
            }`}
          >
            {c.word}
          </button>
        ))}
      </div>
      <GapLayout
        segments={section.segments}
        layout={section.layout}
        gap={(g) => {
          if (g.example) return <span className="rounded px-1 font-semibold italic text-forest-700 underline decoration-dotted">{g.answers[0]}</span>;
          const v = str(value[g.id]);
          const ok = result(g.id);
          return (
            <span className="inline-flex items-baseline gap-1">
              <button
                type="button"
                onClick={() => clickGap(g.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const w = e.dataTransfer.getData("text/plain");
                  if (w && !disabled) place(g.id, w);
                }}
                aria-label={v ? t("gapFilled", { n: g.id, word: v }) : t("gap", { n: g.id })}
                className={`inline-block min-w-[5ch] rounded-md border-b-2 px-2 py-0 text-center font-semibold transition-colors ${tone(ok)} ${
                  target === g.id ? "ring-2 ring-gold-500" : ""
                }`}
              >
                {v || " "}
              </button>
              {g.hint ? <span className="text-ink-soft">({g.hint})</span> : null}
              {reveal && ok === false ? <Key>{g.answers[0]}</Key> : null}
            </span>
          );
        }}
      />
    </div>
  );
}

export function FormsTable({ section, value, set, result, reveal, disabled }: PlayProps<"table">) {
  const t = useTranslations("course.english");
  return (
    <div className="overflow-x-auto rounded-2xl ring-1 ring-paper-3">
      <table className="w-full border-collapse text-left">
        <thead className="bg-forest-800 text-sm text-white">
          <tr>
            {section.columns.map((c, i) => (
              <th key={i} scope="col" className="px-4 py-2.5 font-semibold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {section.cells.map((row, r) => (
            <tr key={r} className="border-t border-paper-3 odd:bg-white even:bg-paper">
              {row.map((cell, c) => (
                <td key={c} className="px-4 py-1.5 align-middle">
                  {cell.map((s, i) =>
                    s.type === "text" ? (
                      <Fragment key={i}>{rich(s.text)}</Fragment>
                    ) : (
                      <GapInput
                        key={i}
                        gap={s.gap}
                        value={str(value[s.gap.id])}
                        onChange={(v) => set(s.gap.id, v)}
                        ok={result(s.gap.id)}
                        reveal={reveal}
                        label={t("cell", { row: r + 1, column: section.columns[c] })}
                        disabled={disabled}
                      />
                    ),
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
