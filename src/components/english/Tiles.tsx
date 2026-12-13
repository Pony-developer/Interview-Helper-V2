"use client";

import { CheckCheck, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, useMemo, useState } from "react";
import { insertAt, normalizeText, seededShuffle, tilesText, wordDiff } from "@/lib/english";
import { Key, Mark, Numbered, tone, type PlayProps } from "./parts";

const tile = "rounded-lg px-2.5 py-1 font-semibold shadow-sm transition";

/** Word tiles put in order: click a tile to add it to the sentence, click it in the sentence to take it back. */
export function Unscramble({ section, value, set, result, reveal, disabled }: PlayProps<"unscramble">) {
  const t = useTranslations("course.english");
  const orders = useMemo(
    () => Object.fromEntries(section.items.map((it) => [it.id, seededShuffle(it.words.map((_, i) => i), `${section.id}:${it.id}`)])),
    [section],
  );
  return (
    <ol className="space-y-6">
      {section.items.map((it, n) => {
        const placed = Array.isArray(value[it.id]) ? (value[it.id] as number[]) : [];
        const ok = result(it.id);
        const pool = orders[it.id].filter((i) => !placed.includes(i));
        return (
          <Numbered key={it.id} n={n + 1}>
            <div
              aria-label={t("yourSentence")}
              className={`flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border-2 border-dashed px-2 py-1.5 ${tone(ok)}`}
            >
              {placed.map((i, k) => (
                <button
                  key={`${i}-${k}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => set(it.id, placed.filter((_, j) => j !== k))}
                  className={`${tile} bg-forest-700 text-white hover:bg-forest-800`}
                  aria-label={t("removeWord", { word: it.words[i] })}
                >
                  {it.words[i]}
                </button>
              ))}
              {placed.length === 0 ? <span className="px-1 text-sm text-ink-soft">{t("tapWords")}</span> : null}
              <span className="ml-auto flex items-center gap-1">
                <Mark ok={ok} />
                {placed.length ? (
                  <button type="button" onClick={() => set(it.id, [])} disabled={disabled} aria-label={t("clear")} className="rounded-full p-1.5 text-ink-soft hover:bg-paper-2">
                    <RotateCcw aria-hidden className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </span>
            </div>
            <div role="group" aria-label={t("tiles")} className="mt-2 flex flex-wrap gap-1.5">
              {pool.map((i) => (
                <button
                  key={i}
                  type="button"
                  disabled={disabled}
                  onClick={() => set(it.id, [...placed, i])}
                  className={`${tile} bg-white text-forest-800 ring-1 ring-forest-200 hover:ring-forest-600`}
                >
                  {it.words[i]}
                </button>
              ))}
            </div>
            {reveal && ok === false ? (
              <p className="mt-1.5">
                <Key>{it.words.join(" ")}</Key>
              </p>
            ) : null}
            <span className="sr-only" aria-live="polite">
              {tilesText(it.words, placed)}
            </span>
          </Numbered>
        );
      })}
    </ol>
  );
}

/** A word to put into a sentence: click the space where it goes. */
export function InsertWord({ section, value, set, result, reveal, disabled }: PlayProps<"insert-word">) {
  const t = useTranslations("course.english");
  return (
    <ol className="space-y-5">
      {section.items.map((it, n) => {
        const words = it.sentence.split(/\s+/);
        const at = typeof value[it.id] === "number" ? (value[it.id] as number) : null;
        const ok = result(it.id);
        const slot = (p: number) =>
          at === p ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => set(it.id, null)}
              aria-label={t("removeWord", { word: it.word })}
              className={`mx-1 rounded-md px-1.5 font-bold ${ok === undefined ? "bg-gold-300 text-forest-950" : ok ? "bg-success text-white" : "bg-danger text-white"}`}
            >
              {it.word}
            </button>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => set(it.id, p)}
              aria-label={p < words.length ? t("insertBefore", { word: it.word, next: words[p] }) : t("insertEnd", { word: it.word })}
              className="group mx-0.5 inline-flex h-7 w-3 items-center justify-center rounded align-middle hover:w-5 hover:bg-gold-100 focus-visible:w-5 focus-visible:bg-gold-100"
            >
              <span aria-hidden className="h-4 w-px rounded bg-forest-600/20 group-hover:w-0.5 group-hover:bg-gold-600 group-focus-visible:w-0.5 group-focus-visible:bg-gold-600" />
            </button>
          );
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="leading-[2.2]">
              {words.map((w, i) => (
                <Fragment key={i}>
                  {slot(i)}
                  <span>{w}</span>
                </Fragment>
              ))}
              {slot(words.length)}
              <span className="ml-2 rounded-full bg-forest-100 px-2.5 py-0.5 text-sm font-semibold text-forest-800">({it.word})</span>
              <span className="ml-2 inline-flex align-middle">
                <Mark ok={ok} />
              </span>
            </p>
            {reveal && ok === false ? <Key>{insertAt(it.sentence, it.word, it.positions[0])}</Key> : null}
          </Numbered>
        );
      })}
    </ol>
  );
}

/**
 * Find the mistake: click a word to change it (clear it to delete it, type two words to add one), or say
 * the sentence is right as it is.
 */
export function FindError({ section, value, set, result, reveal, disabled }: PlayProps<"find-error">) {
  const t = useTranslations("course.english");
  const [editing, setEditing] = useState<{ item: string; index: number; text: string } | null>(null);

  return (
    <ol className="space-y-5">
      {section.items.map((it, n) => {
        const answered = typeof value[it.id] === "string";
        const current = answered ? (value[it.id] as string) : it.sentence;
        const words = current.split(/\s+/).filter(Boolean);
        const ok = result(it.id);
        const unchanged = answered && normalizeText(current) === normalizeText(it.sentence);
        const changed = new Set(
          wordDiff(it.sentence, current)
            .filter((p) => p.op === "missing")
            .map((p) => p.word),
        );

        function commit() {
          if (!editing || editing.item !== it.id) return;
          const next = [...words];
          next.splice(editing.index, 1, ...editing.text.split(/\s+/).filter(Boolean));
          set(it.id, next.join(" "));
          setEditing(null);
        }

        return (
          <Numbered key={it.id} n={n + 1}>
            <div className={`flex flex-wrap items-center gap-1 rounded-xl border-2 px-2 py-1.5 ${tone(ok)}`}>
              {words.map((w, i) =>
                editing?.item === it.id && editing.index === i ? (
                  <input
                    key={i}
                    autoFocus
                    value={editing.text}
                    onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                    onBlur={commit}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        commit();
                      } else if (e.key === "Escape") setEditing(null);
                    }}
                    aria-label={t("editWord", { word: w })}
                    style={{ width: `${Math.max(4, editing.text.length + 2)}ch` }}
                    className="rounded-md border-2 border-gold-500 bg-white px-1 font-medium text-ink outline-none"
                  />
                ) : (
                  <button
                    key={i}
                    type="button"
                    disabled={disabled}
                    onClick={() => setEditing({ item: it.id, index: i, text: w })}
                    className={`rounded-md px-1 py-0.5 transition-colors hover:bg-gold-100 ${changed.has(w) && !unchanged ? "bg-gold-100 font-semibold text-gold-800 underline decoration-gold-500" : "text-ink"}`}
                    aria-label={t("editWord", { word: w })}
                  >
                    {w}
                  </button>
                ),
              )}
              <span className="ml-auto flex items-center gap-1.5">
                <Mark ok={ok} />
                <button
                  type="button"
                  disabled={disabled}
                  aria-pressed={unchanged}
                  onClick={() => set(it.id, unchanged ? null : it.sentence)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    unchanged ? "bg-forest-700 text-white" : "bg-paper-2 text-forest-800 hover:bg-forest-100"
                  }`}
                >
                  <CheckCheck aria-hidden className="h-3.5 w-3.5" />
                  {t("correctAsIs")}
                </button>
                {answered && !unchanged ? (
                  <button type="button" onClick={() => set(it.id, null)} disabled={disabled} aria-label={t("undo")} className="rounded-full p-1.5 text-ink-soft hover:bg-paper-2">
                    <RotateCcw aria-hidden className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </span>
            </div>
            {reveal && ok === false ? <Key>{it.answers ? it.answers[0] : t("wasCorrect")}</Key> : null}
          </Numbered>
        );
      })}
    </ol>
  );
}
