"use client";

import { CheckCircle2, Eye, EyeOff, RotateCcw, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useState, useTransition, type ReactNode } from "react";
import { checkEnglish, localize, type EnglishAnswers, type EnglishRun, type EnglishSpec, type Section } from "@/lib/english";
import { Match, Sort } from "./Boards";
import { Cloze, FormsTable, PickWord, WordBank } from "./GapText";
import { Dictation, KeyWord, MultipleChoice, Prompts, Rewrite } from "./Items";
import { rich, type PlayProps } from "./parts";
import { Dialogue, Writing } from "./Production";
import { FindError, InsertWord, Unscramble } from "./Tiles";

/* eslint-disable @typescript-eslint/no-explicit-any -- each playground narrows its own section */
const PLAYGROUNDS: Record<Section["kind"], (p: PlayProps<any>) => ReactNode> = {
  cloze: Cloze,
  "word-bank": WordBank,
  "pick-word": PickWord,
  "multiple-choice": MultipleChoice,
  sort: Sort,
  table: FormsTable,
  prompts: Prompts,
  unscramble: Unscramble,
  "insert-word": InsertWord,
  "find-error": FindError,
  rewrite: Rewrite,
  "key-word": KeyWord,
  match: Match,
  dialogue: Dialogue,
  dictation: Dictation,
  writing: Writing,
};
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Reads saved answers (the practice's "code"); anything unreadable starts empty. */
export function parseAnswers(code: string | null | undefined): EnglishAnswers {
  if (!code) return {};
  try {
    const v = JSON.parse(code) as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as EnglishAnswers) : {};
  } catch {
    return {};
  }
}

type Props = {
  spec: EnglishSpec;
  initial: EnglishAnswers;
  /** Called on every change, e.g. to keep a draft. */
  onChange?: (answers: EnglishAnswers) => void;
  /** Called after the browser has checked the answers, e.g. to submit the result. */
  onCheck?: (run: EnglishRun, answers: EnglishAnswers) => Promise<void> | void;
  /** Shown under the score: whether the result was saved, a sign-in note… */
  status?: ReactNode;
  disabled?: boolean;
};

/**
 * An English exercise: its sections, each in its own playground, and one "Check" for all of them.
 * After a check every item shows whether it's right; "Show answers" adds the key next to the wrong ones.
 */
export function EnglishWorkbook({ spec, initial, onChange, onCheck, status, disabled }: Props) {
  const t = useTranslations("course.english");
  const locale = useLocale() === "uk" ? "uk" : "en";
  const [answers, setAnswers] = useState<EnglishAnswers>(initial);
  const [results, setResults] = useState<Map<string, boolean> | null>(null);
  const [run, setRun] = useState<EnglishRun | null>(null);
  const [reveal, setReveal] = useState(false);
  const [pending, startTransition] = useTransition();

  const setter = useCallback(
    (sid: string) => (iid: string, v: unknown) => {
      setAnswers((prev) => {
        const section = { ...(prev[sid] ?? {}) };
        if (v === null || v === undefined) delete section[iid];
        else section[iid] = v;
        const next = { ...prev, [sid]: section };
        onChange?.(next);
        return next;
      });
      setResults((prev) => {
        if (!prev?.has(`${sid}.${iid}`)) return prev;
        const next = new Map(prev);
        next.delete(`${sid}.${iid}`);
        return next;
      });
    },
    [onChange],
  );

  function check() {
    if (pending || disabled) return;
    const result = checkEnglish(spec, answers);
    setRun(result);
    setResults(new Map(result.sections.flatMap((s) => s.results.map((r) => [`${s.id}.${r.id}`, r.ok] as const))));
    startTransition(async () => {
      await onCheck?.(result, answers);
    });
  }

  function reset() {
    setAnswers({});
    onChange?.({});
    setResults(null);
    setRun(null);
    setReveal(false);
  }

  return (
    <div className="space-y-6">
      {spec.sections.map((section, i) => {
        const Play = PLAYGROUNDS[section.kind];
        const ok = run?.sections.find((s) => s.id === section.id)?.results;
        const right = ok?.filter((r) => r.ok).length;
        return (
          <section key={section.id} aria-labelledby={`ex-${section.id}`} className="rounded-3xl bg-white px-5 py-6 shadow-card ring-1 ring-paper-3 sm:px-7">
            <header className="mb-5 flex items-start gap-3.5">
              {spec.sections.length > 1 ? (
                <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest-800 font-bold text-gold-300 shadow-sm">
                  {i + 1}
                </span>
              ) : null}
              <div className="min-w-0 flex-1">
                <h3 id={`ex-${section.id}`} className="font-bold leading-snug text-forest-950">
                  {rich(localize(section.instructions, locale))}
                </h3>
                {section.example ? (
                  <p className="mt-1.5 text-sm italic text-ink-muted">
                    <span className="not-italic font-semibold text-forest-700">{t("example")}</span> {rich(section.example)}
                  </p>
                ) : null}
              </div>
              <span className="hidden shrink-0 rounded-full bg-paper-2 px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-ink-soft sm:inline">
                {t(`kinds.${section.kind}`)}
              </span>
              {ok ? (
                <span className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-xs font-bold tabular-nums ${right === ok.length ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
                  {right}/{ok.length}
                </span>
              ) : null}
            </header>
            <Play
              section={section}
              value={answers[section.id] ?? {}}
              set={setter(section.id)}
              result={(iid: string) => results?.get(`${section.id}.${iid}`)}
              reveal={reveal}
              disabled={disabled}
            />
          </section>
        );
      })}

      <div className="sticky bottom-3 z-10 flex flex-col gap-2 rounded-3xl bg-forest-900 px-4 py-3 text-forest-50 shadow-lift ring-1 ring-forest-800 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-4">
        <div role="status" aria-live="polite" className={`min-w-0 text-sm ${run || status ? "" : "hidden sm:block"}`}>
          {run ? (
            <p className={`font-semibold ${run.passed ? "text-gold-300" : "text-[#f4a39a]"}`}>
              {run.passed ? t("passed", { total: run.total }) : t("failed", { correct: run.correct, total: run.total })}
            </p>
          ) : (
            <p className="text-forest-200">{t("hint")}</p>
          )}
          {status ? <div className="mt-0.5 text-xs text-forest-200">{status}</div> : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={reset}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-forest-100 hover:bg-white/10 disabled:opacity-50"
          >
            <RotateCcw aria-hidden className="h-3.5 w-3.5" />
            {t("reset")}
          </button>
          {run && !run.passed ? (
            <button
              type="button"
              onClick={() => setReveal((r) => !r)}
              aria-pressed={reveal}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              {reveal ? <EyeOff aria-hidden className="h-3.5 w-3.5" /> : <Eye aria-hidden className="h-3.5 w-3.5" />}
              {reveal ? t("hideAnswers") : t("showAnswers")}
            </button>
          ) : null}
          <button
            type="button"
            onClick={check}
            disabled={pending || disabled}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 font-bold text-forest-950 transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <CheckCircle2 aria-hidden className="h-4 w-4" />}
            {pending ? t("checking") : t("check")}
          </button>
        </div>
      </div>
    </div>
  );
}
