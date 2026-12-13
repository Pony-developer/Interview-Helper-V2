"use client";

import { Check, Circle, Play, Square, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { localize, writingStats } from "@/lib/english";
import { AnswerLine, rich, SpeakButton, str, type PlayProps } from "./parts";
import { useSpeak } from "./speech";

/**
 * Pair work for one: the other part is read aloud, and the learner answers each of their turns from the
 * cue, by typing or by speaking. "Play" reads the whole conversation with the learner's own answers in it.
 */
export function Dialogue({ section, value, set, result, reveal, disabled }: PlayProps<"dialogue">) {
  const t = useTranslations("course.english");
  const { supported, speaking, speakAll, stop } = useSpeak();
  const lines = section.turns.map((turn) => turn.text ?? str(value[turn.id])).filter((l) => l.trim());
  let mine = 0;

  return (
    <div className="space-y-3">
      {supported ? (
        <button
          type="button"
          onClick={() => (speaking ? stop() : speakAll(lines))}
          className="inline-flex items-center gap-2 rounded-full bg-forest-800 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-700"
        >
          {speaking ? <Square aria-hidden className="h-4 w-4" /> : <Play aria-hidden className="h-4 w-4" />}
          {speaking ? t("stop") : t("playDialogue")}
        </button>
      ) : null}
      <ol className="space-y-3">
        {section.turns.map((turn, i) => {
          const right = turn.role === 1;
          const name = section.roles[turn.role];
          return (
            <li key={turn.id ?? i} className={`flex gap-2.5 ${right ? "flex-row-reverse" : ""}`}>
              <span
                aria-hidden
                className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${right ? "bg-gold-300 text-forest-950" : "bg-forest-800 text-white"}`}
              >
                {name.slice(0, 2)}
              </span>
              <div className={`max-w-[85%] flex-1 rounded-2xl px-4 py-2.5 sm:flex-none sm:basis-[34rem] ${right ? "rounded-tr-sm bg-gold-100/60" : "rounded-tl-sm bg-forest-50"}`}>
                <p className="sr-only">{name}:</p>
                {turn.answers ? (
                  <div className="space-y-1.5">
                    {turn.cue ? <p className="text-sm italic text-forest-800">{rich(turn.cue)}</p> : null}
                    <AnswerLine
                      value={str(value[turn.id])}
                      onChange={(v) => set(turn.id, v)}
                      ok={result(turn.id)}
                      reveal={reveal}
                      answer={turn.answers[0]}
                      label={t("yourTurn", { n: ++mine })}
                      placeholder={t("sayOrType")}
                      disabled={disabled}
                    />
                  </div>
                ) : (
                  <p className="flex items-start gap-2 leading-relaxed text-ink">
                    <span className="flex-1">{rich(turn.text ?? "")}</span>
                    <SpeakButton text={turn.text ?? ""} compact />
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** A guided writing task: live word count and target structures, and a model answer after the first check. */
export function Writing({ section, value, set, result, reveal, disabled }: PlayProps<"writing">) {
  const t = useTranslations("course.english");
  const locale = useLocale() === "uk" ? "uk" : "en";
  const text = str(value.text);
  const stats = writingStats(section, text);
  const checked = result("words") !== undefined;
  const range = section.maxWords ? `${section.minWords}–${section.maxWords}` : `${section.minWords}+`;

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-2xl bg-forest-50 px-5 py-4 text-ink ring-1 ring-forest-200">
        {section.brief.split(/\n{2,}/).map((p, i) => (
          <p key={i} className="whitespace-pre-line leading-relaxed">
            {rich(p)}
          </p>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl ring-1 ring-paper-3 focus-within:ring-2 focus-within:ring-forest-600">
        <textarea
          value={text}
          onChange={(e) => set("text", e.target.value)}
          disabled={disabled}
          rows={9}
          aria-label={t("yourText")}
          spellCheck
          lang="en"
          className="block w-full resize-y bg-white px-5 py-4 font-serif text-[1.05rem] leading-relaxed text-ink outline-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-paper-3 bg-paper px-5 py-2 text-sm">
          <span className={stats.lengthOk ? "font-semibold text-success" : "text-ink-muted"}>{t("words", { count: stats.words, range })}</span>
          {checked ? <span className="text-ink-soft">{result("words") ? t("lengthOk") : t("lengthOff", { range })}</span> : null}
        </div>
      </div>
      {section.checks.length ? (
        <div>
          <h4 className="mb-2 font-mono text-xs uppercase tracking-[0.16em] text-forest-700">{t("targets")}</h4>
          <ul className="space-y-1.5">
            {section.checks.map((c, i) => {
              const s = stats.checks[i];
              const ok = result(c.id);
              const Icon = s.ok ? Check : ok === false ? X : Circle;
              return (
                <li key={c.id} className="flex items-start gap-2.5 text-sm">
                  <Icon aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${s.ok ? "text-success" : ok === false ? "text-danger" : "text-ink-soft/50"}`} />
                  <span className={s.ok ? "text-ink" : "text-ink-muted"}>
                    {localize(c.label, locale)}
                    {(c.min ?? 1) > 1 ? <span className="text-ink-soft"> ({t("found", { found: s.found, min: c.min ?? 1 })})</span> : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
      {section.model && (checked || reveal) ? (
        <details className="rounded-2xl bg-gold-100/50 px-5 py-3 ring-1 ring-gold-300" open={reveal}>
          <summary className="cursor-pointer font-semibold text-gold-800">{t("model")}</summary>
          <p className="mt-2 whitespace-pre-line font-serif leading-relaxed text-ink">{section.model}</p>
        </details>
      ) : null}
    </div>
  );
}
