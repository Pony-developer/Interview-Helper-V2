"use client";

import { CheckCircle2, Eye, EyeOff, RotateCcw, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useState, useTransition, type ReactNode } from "react";

/** The learner's answers: by section id, then by item id. They are also the practice's saved "code". */
export type Answers = Record<string, Record<string, unknown>>;
export type Run = { sections: { id: string; results: { id: string; ok: boolean }[] }[]; output: string; passed: boolean; correct: number; total: number };

/** What every playground gets, besides its section. */
export type Play = {
  /** The learner's answers in this section, by item id. */
  value: Record<string, unknown>;
  set: (itemId: string, value: unknown) => void;
  /** The result of the last check for an item; undefined until checked or after the item changed. */
  result: (itemId: string) => boolean | undefined;
  /** Show the key next to wrong answers. */
  reveal: boolean;
  /** Nothing can change (interview or while checking). */
  disabled?: boolean;
};

/** Reads saved answers (the practice's "code"); anything unreadable starts empty. */
export function parseAnswers(code: string | null | undefined): Answers {
  if (!code) return {};
  try {
    const v = JSON.parse(code) as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Answers) : {};
  } catch {
    return {};
  }
}

export type WorkbookProps = {
  initial: Answers;
  /** Called on every change, e.g. to keep a draft. */
  onChange?: (answers: Answers) => void;
  /** Called after the browser has checked the answers, e.g. to submit the result. */
  onCheck?: (run: Run, answers: Answers) => Promise<void> | void;
  /** Shown under the score: whether the result was saved, a sign-in note… */
  status?: ReactNode;
  disabled?: boolean;
};

type Props<S> = WorkbookProps & {
  sections: S[];
  check: (answers: Answers) => Run;
  /** The rubric of a section, its worked example and the name of its playground. */
  head: (section: S) => { title: ReactNode; example?: ReactNode; kind: string };
  play: (section: S, props: Play) => ReactNode;
};

/**
 * An exercise: its sections, each in its own playground, and one "Check" for all of them. After a check every
 * item shows whether it's right; "Show the key" adds the key next to the wrong ones.
 */
export function Workbook<S extends { id: string }>({ sections, check: run_, head, play, initial, onChange, onCheck, status, disabled }: Props<S>) {
  const t = useTranslations("course.english");
  const [answers, setAnswers] = useState<Answers>(initial);
  const [results, setResults] = useState<Map<string, boolean> | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [reveal, setReveal] = useState(false);
  const [round, setRound] = useState(0);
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
    const result = run_(answers);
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
    // Playgrounds may keep unfinished input of their own; a new round starts them afresh.
    setRound((r) => r + 1);
  }

  return (
    <div className="space-y-6">
      {sections.map((section, i) => {
        const { title, example, kind } = head(section);
        const ok = run?.sections.find((s) => s.id === section.id)?.results;
        const right = ok?.filter((r) => r.ok).length;
        return (
          <section key={`${round}:${section.id}`} aria-labelledby={`ex-${section.id}`} className="rounded-3xl bg-white px-5 py-6 shadow-card ring-1 ring-paper-3 sm:px-7">
            <header className="mb-5 flex items-start gap-3.5">
              {sections.length > 1 ? (
                <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest-800 font-bold text-gold-300 shadow-sm">
                  {i + 1}
                </span>
              ) : null}
              <div className="min-w-0 flex-1">
                <h3 id={`ex-${section.id}`} className="font-bold leading-snug text-forest-950">
                  {title}
                </h3>
                {example ? (
                  <p className="mt-1.5 text-sm italic text-ink-muted">
                    <span className="not-italic font-semibold text-forest-700">{t("example")}</span> {example}
                  </p>
                ) : null}
              </div>
              <span className="hidden shrink-0 rounded-full bg-paper-2 px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-ink-soft sm:inline">{kind}</span>
              {ok ? (
                <span className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-xs font-bold tabular-nums ${right === ok.length ? "bg-success-soft text-success" : "bg-danger-soft text-danger"}`}>
                  {right}/{ok.length}
                </span>
              ) : null}
            </header>
            {play(section, {
              value: answers[section.id] ?? {},
              set: setter(section.id),
              result: (iid) => results?.get(`${section.id}.${iid}`),
              reveal,
              disabled,
            })}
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
