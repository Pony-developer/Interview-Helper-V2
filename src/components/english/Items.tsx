"use client";

import { useTranslations } from "next-intl";
import { closest, countWords, keyWordProblem, wordDiff } from "@/lib/english";
import { AnswerLine, FactCardView, Key, Mark, MicButton, Numbered, rich, SpeakButton, str, tone, type PlayProps } from "./parts";

const LETTERS = "ABCDE";

/** Options A, B, C; the chosen one is shown inside the gap of the prompt. */
export function MultipleChoice({ section, value, set, result, reveal, disabled }: PlayProps<"multiple-choice">) {
  const t = useTranslations("course.english");
  return (
    <ol className="space-y-5">
      {section.items.map((it, n) => {
        const chosen = typeof value[it.id] === "number" ? (value[it.id] as number) : null;
        const ok = result(it.id);
        const [head, ...tail] = it.prompt.split("___");
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="leading-relaxed">
              {rich(head)}
              {tail.length ? (
                <>
                  <span className={`mx-1 inline-block min-w-[6ch] rounded-md border-b-2 px-1.5 text-center font-semibold ${tone(chosen === null ? undefined : ok)}`}>
                    {chosen === null ? " " : it.options[chosen]}
                  </span>
                  {rich(tail.join("___"))}
                </>
              ) : null}
            </p>
            <div role="radiogroup" aria-label={t("item", { n: n + 1 })} className="mt-2 flex flex-wrap items-center gap-2">
              {it.options.map((o, i) => {
                const on = chosen === i;
                return (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={disabled}
                    onClick={() => set(it.id, on ? null : i)}
                    className={`inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3.5 text-sm font-medium ring-1 transition ${
                      on
                        ? ok === undefined
                          ? "bg-forest-700 text-white ring-forest-700"
                          : ok
                            ? "bg-success text-white ring-success"
                            : "bg-danger text-white ring-danger"
                        : "bg-white text-ink ring-paper-3 hover:ring-forest-600"
                    }`}
                  >
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${on ? "bg-white/20" : "bg-paper-2 text-forest-800"}`}>
                      {LETTERS[i]}
                    </span>
                    {o}
                  </button>
                );
              })}
              {chosen !== null ? <Mark ok={ok} /> : null}
              {reveal && ok === false ? <Key>{`${LETTERS[it.answer]} ${it.options[it.answer]}`}</Key> : null}
            </div>
          </Numbered>
        );
      })}
    </ol>
  );
}

/** Cues ("water / boil / at 100°C") written or said as full sentences, optionally about a card of facts. */
export function Prompts({ section, value, set, result, reveal, disabled }: PlayProps<"prompts">) {
  const t = useTranslations("course.english");
  return (
    <div className="space-y-5">
      {section.card ? <FactCardView card={section.card} /> : null}
      <ol className="space-y-4">
        {section.items.map((it, n) => (
          <Numbered key={it.id} n={n + 1}>
            <p className="mb-1.5 font-medium text-forest-900">{rich(it.prompt)}</p>
            <AnswerLine
              value={str(value[it.id])}
              onChange={(v) => set(it.id, v)}
              ok={result(it.id)}
              reveal={reveal}
              answer={it.answers[0]}
              label={t("item", { n: n + 1 })}
              placeholder={t("sentencePlaceholder")}
              disabled={disabled}
            />
          </Numbered>
        ))}
      </ol>
    </div>
  );
}

/** A sentence rewritten in another structure; with a lead, only the missing part is written. */
export function Rewrite({ section, value, set, result, reveal, disabled }: PlayProps<"rewrite">) {
  const t = useTranslations("course.english");
  return (
    <ol className="space-y-5">
      {section.items.map((it, n) => {
        const ok = result(it.id);
        const v = str(value[it.id]);
        const [before, after] = it.lead ? it.lead.split("___") : [null, null];
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="mb-2 leading-relaxed text-ink">{rich(it.source)}</p>
            {it.lead ? (
              <div className="space-y-1.5">
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 leading-[2.2]">
                  <span className="text-forest-800">→</span>
                  {before ? <span>{before}</span> : null}
                  <input
                    type="text"
                    value={v}
                    onChange={(e) => set(it.id, e.target.value)}
                    aria-label={t("item", { n: n + 1 })}
                    disabled={disabled}
                    autoComplete="off"
                    spellCheck={false}
                    style={{ width: `${Math.min(Math.max(12, ...it.answers.map((a) => a.length + 2), v.length + 2), 48)}ch` }}
                    className={`max-w-full rounded-md border-b-2 px-1.5 py-0.5 font-medium outline-none ${tone(ok)}`}
                  />
                  {after ? <span>{after}</span> : null}
                  <Mark ok={ok} />
                  <MicButton onText={(x) => set(it.id, x)} disabled={disabled} />
                </p>
                {reveal && ok === false ? <Key>{it.answers[0]}</Key> : null}
              </div>
            ) : (
              <AnswerLine
                value={v}
                onChange={(x) => set(it.id, x)}
                ok={ok}
                reveal={reveal}
                answer={it.answers[0]}
                label={t("item", { n: n + 1 })}
                placeholder={t("sentencePlaceholder")}
                disabled={disabled}
              />
            )}
          </Numbered>
        );
      })}
    </ol>
  );
}

/** "Two to five words, including the word given": a live counter says when the answer can't be right yet. */
export function KeyWord({ section, value, set, result, reveal, disabled }: PlayProps<"key-word">) {
  const t = useTranslations("course.english");
  return (
    <ol className="space-y-6">
      {section.items.map((it, n) => {
        const ok = result(it.id);
        const v = str(value[it.id]);
        const min = it.min ?? 2;
        const max = it.max ?? 5;
        const problem = v.trim() ? keyWordProblem(v, it.keyword, min, max) : null;
        return (
          <Numbered key={it.id} n={n + 1}>
            <p className="leading-relaxed">{rich(it.source)}</p>
            <p className="my-2 inline-block rounded-md bg-forest-900 px-2.5 py-0.5 font-mono text-sm font-bold uppercase tracking-widest text-gold-300">
              {it.keyword}
            </p>
            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 leading-[2.2]">
              {it.before ? <span>{it.before}</span> : null}
              <input
                type="text"
                value={v}
                onChange={(e) => set(it.id, e.target.value)}
                aria-label={t("item", { n: n + 1 })}
                aria-describedby={`${section.id}-${it.id}-count`}
                disabled={disabled}
                autoComplete="off"
                spellCheck={false}
                className={`w-[min(100%,26ch)] rounded-md border-b-2 px-1.5 py-0.5 font-medium outline-none ${tone(ok)}`}
              />
              {it.after ? <span>{it.after}</span> : null}
              <Mark ok={ok} />
            </p>
            <p id={`${section.id}-${it.id}-count`} className={`mt-1 text-xs ${problem ? "text-warning" : "text-ink-soft"}`}>
              {t("wordCount", { count: v.trim() ? countWords(v) : 0, min, max })}
              {problem ? ` · ${t(`keyWord.${problem}`, { word: it.keyword, min, max })}` : null}
            </p>
            {reveal && ok === false ? <Key>{it.answers[0]}</Key> : null}
          </Numbered>
        );
      })}
    </ol>
  );
}

/** Listen (at normal or slow speed) and write; after a check the words are compared one by one. */
export function Dictation({ section, value, set, result, reveal, disabled }: PlayProps<"dictation">) {
  const t = useTranslations("course.english");
  return (
    <ol className="space-y-5">
      {section.items.map((it, n) => {
        const ok = result(it.id);
        const v = str(value[it.id]);
        const target = closest(v, it.answers ?? [it.text]);
        return (
          <Numbered key={it.id} n={n + 1}>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <SpeakButton text={it.text} />
              <SpeakButton text={it.text} rate={0.6} label={t("slowly")} />
            </div>
            <AnswerLine
              value={v}
              onChange={(x) => set(it.id, x)}
              ok={ok}
              reveal={false}
              answer={target}
              label={t("item", { n: n + 1 })}
              placeholder={t("dictationPlaceholder")}
              disabled={disabled}
              speech={false}
            />
            {ok === false && v.trim() ? (
              <p className="mt-1.5 flex flex-wrap gap-1 text-sm" aria-label={t("comparison")}>
                {wordDiff(v, target).map((p, i) =>
                  p.op === "same" ? (
                    <span key={i} className="text-ink">
                      {p.word}
                    </span>
                  ) : p.op === "extra" ? (
                    <del key={i} className="text-danger" title={t("extraWord")}>
                      {p.word}
                    </del>
                  ) : reveal ? (
                    <ins key={i} className="rounded bg-gold-100 px-1 text-gold-800 no-underline" title={t("missingWord")}>
                      {p.word}
                    </ins>
                  ) : (
                    <span key={i} className="rounded bg-gold-100 px-1 text-gold-800" title={t("missingWord")}>
                      {"_".repeat(Math.min(p.word.length, 8))}
                    </span>
                  ),
                )}
              </p>
            ) : reveal && ok === false ? (
              <p className="mt-1.5">
                <Key>{target}</Key>
              </p>
            ) : null}
          </Numbered>
        );
      })}
    </ol>
  );
}
