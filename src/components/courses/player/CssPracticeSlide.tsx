"use client";

import { Check, CheckCircle2, Circle, Code2, RotateCcw, X, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore, useTransition, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { submitBrowserPracticeAction, type PracticeOutcome } from "@/app/actions/course";
import { CodeEditor } from "@/components/admin/CodeEditor";
import type { OutputGroundHandle } from "@/components/interview/OutputGround";
import { useRouter } from "@/i18n/navigation";
import { cssPage, parseCssSpec, runCssChecks, setPageCss, type CssRun, type CssSpec } from "@/lib/css-check";
import { CertificateEarned } from "./CertificateMeter";

/** Where the draft of a practice is kept: the course's key, or the interview's own one. */
export const draftKey = (slideId: string, interview?: InterviewMode) => interview?.storageKey ?? `assay:course-draft:${slideId}`;

/** An interview step that uses a course practice screen (see `interview` in the props). */
export type InterviewMode = { handleRef?: Ref<OutputGroundHandle>; storageKey: string; disabled?: boolean };

export function readDraft(slideId: string, interview?: InterviewMode) {
  try {
    return window.localStorage.getItem(draftKey(slideId, interview));
  } catch {
    return null;
  }
}

export function writeDraft(slideId: string, code: string | null, interview?: InterviewMode) {
  try {
    if (code === null) window.localStorage.removeItem(draftKey(slideId, interview));
    else window.localStorage.setItem(draftKey(slideId, interview), code);
  } catch {
    /* storage unavailable: the draft just isn't kept */
  }
}

/**
 * A CSS practice: the learner styles a given piece of HTML, sees the page change while typing, and a
 * checklist says which requirements it meets. The check runs in the browser (src/lib/css-check); the
 * server compares the checklist result like any other practice output.
 */
type Props = {
  slideId: string;
  /** The HTML and the checklist as JSON (CssSpec). */
  setup: string;
  starter: string;
  savedCode: string | null;
  maxScore: number;
  /** Signed-in learners get their score saved; anyone can practise. */
  signedIn: boolean;
  signInNote: ReactNode;
  /**
   * Interview mode (src/components/interview/ChecklistGround.tsx): nothing is scored here. The interview
   * runs the check through `handleRef` and submits the result itself; the draft lives under `storageKey`.
   */
  interview?: InterviewMode;
};

const noop = () => () => {};

/** Mounts on the client only: the editor starts from a draft in localStorage. */
export function CssPracticeSlide(props: Props) {
  const t = useTranslations("course.css");
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  if (!hydrated) return <div aria-hidden className="h-[34rem] animate-pulse rounded-3xl bg-forest-900/90" />;
  const spec = parseCssSpec(props.setup);
  if (!spec) return <p role="alert">{t("server")}</p>;
  return <CssPractice {...props} spec={spec} />;
}

function CssPractice({ slideId, spec, starter, savedCode, maxScore, signedIn, signInNote, interview }: Props & { spec: CssSpec }) {
  const t = useTranslations("course.css");
  const locale = useLocale() === "uk" ? "uk" : "en";
  const router = useRouter();
  const [code, setCode] = useState(() => readDraft(slideId, interview) ?? savedCode ?? starter);
  const [run, setRun] = useState<CssRun | null>(null);
  const [outcome, setOutcome] = useState<PracticeOutcome | null>(null);
  const [failure, setFailure] = useState(false);
  const [pending, startTransition] = useTransition();

  function change(next: string) {
    setCode(next);
    writeDraft(slideId, next === starter ? null : next, interview);
  }

  function reset() {
    change(starter);
    setRun(null);
    setOutcome(null);
    setFailure(false);
  }

  async function evaluate() {
    const result = await runCssChecks(spec, code);
    setRun(result);
    return result;
  }

  useImperativeHandle(
    interview?.handleRef,
    () => ({
      run: async () => {
        const result = await evaluate();
        return result.ok
          ? { status: "ran", output: result.output, shown: result.output, error: null, label: null }
          : { status: "ran", output: null, shown: "", error: t(result.error), label: "runtimeError" };
      },
      getFiles: () => ({ "style.css": code }),
    }),
  );

  function check() {
    if (pending || interview?.disabled) return;
    startTransition(async () => {
      setFailure(false);
      const result = await evaluate();
      if (interview) return;
      const res = await submitBrowserPracticeAction(slideId, code, result.ok ? result.output : null);
      if (!res.ok) {
        setFailure(true);
        setOutcome(null);
        return;
      }
      setOutcome(res.outcome);
      if (res.outcome?.saved) router.refresh();
    });
  }

  function onKeyDownCapture(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.stopPropagation();
      check();
    }
  }

  const results = new Map(run?.ok ? run.results.map((r) => [r.id, r.ok]) : []);
  const done = [...results.values()].filter(Boolean).length;

  return (
    <div className="space-y-5">
      <details className="group overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-paper-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 font-semibold text-forest-700 marker:hidden sm:px-6">
          <Code2 aria-hidden className="h-4 w-4 text-gold-600" />
          {t("html")}
          <span className="ml-auto text-xs font-normal text-ink-muted group-open:hidden">{t("htmlShow")}</span>
        </summary>
        <pre className="max-h-96 overflow-auto border-t border-paper-3 bg-paper px-5 py-4 font-mono text-[0.8rem] leading-relaxed text-ink sm:px-6">
          {spec.html.trim()}
        </pre>
      </details>

      <div className="overflow-hidden rounded-3xl bg-forest-900 shadow-lift ring-1 ring-forest-800" onKeyDownCapture={onKeyDownCapture}>
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-gold-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            </span>
            <span className="ml-2 truncate rounded-md bg-white/10 px-2.5 py-1 font-mono text-xs text-forest-50">style.css</span>
          </div>
          <button
            type="button"
            onClick={reset}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 pointer-coarse:min-h-10 text-xs font-semibold text-forest-100 transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw aria-hidden className="h-3.5 w-3.5" />
            {t("reset")}
          </button>
        </div>
        <div className="p-2 sm:p-3">
          <CodeEditor value={code} onChange={change} language="css" rows={14} ariaLabel={t("editor")} />
        </div>
        <div className="flex flex-col gap-3 border-t border-white/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs leading-relaxed text-forest-200">
            {t("poweredBy")}
            {signedIn ? null : <> {signInNote}</>}
          </p>
          <button
            type="button"
            onClick={check}
            disabled={pending || interview?.disabled}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 font-bold text-forest-950 transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <CheckCircle2 aria-hidden className="h-4 w-4" />}
            {pending ? t("checking") : t("check")}
          </button>
        </div>
      </div>

      <CssPreview html={spec.html} css={code} />

      {!pending && outcome?.certificate?.new ? <CertificateEarned id={outcome.certificate.id} /> : null}

      <section className="overflow-hidden rounded-3xl bg-forest-950 text-forest-50 shadow-card">
        <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-gold-300">{t("checklist")}</h2>
          <span className={`rounded-full px-3 py-1 font-mono text-xs font-bold tabular-nums ${outcome?.passed ? "bg-gold-500 text-forest-950" : "bg-white/10"}`}>
            {outcome?.passed ? `${outcome.score}/${maxScore}` : `${done}/${spec.checks.length}`}
          </span>
        </header>
        <div className="space-y-4 px-5 py-5">
          <div role="status" aria-live="polite" className="space-y-2 empty:hidden">
            {run && !run.ok ? (
              <p className="font-semibold text-[#f4a39a]">{t(run.error)}</p>
            ) : run?.ok ? (
              <p className={`font-semibold ${run.passed ? "text-gold-300" : "text-[#f4a39a]"}`}>
                {run.passed ? t("passed") : t("failed", { done, total: spec.checks.length })}
                {outcome?.saved ? <span className="ml-2 font-normal text-forest-200">{t("saved")}</span> : null}
              </p>
            ) : null}
            {failure ? <p className="font-semibold text-gold-100">{t("server")}</p> : null}
          </div>
          <ul className="space-y-2.5">
            {spec.checks.map((c) => {
              const ok = results.get(c.id);
              const Icon = ok === undefined ? Circle : ok ? Check : X;
              return (
                <li key={c.id} className="flex items-start gap-3 text-sm leading-relaxed">
                  <Icon
                    aria-hidden
                    className={`mt-1 h-4 w-4 shrink-0 ${ok === undefined ? "text-white/30" : ok ? "text-gold-400" : "text-[#f4a39a]"}`}
                  />
                  <span className={ok === false ? "text-white" : "text-forest-100"}>
                    {inlineCode(c.label[locale])}
                    {ok === undefined ? null : <span className="sr-only"> ({ok ? t("met") : t("notMet")})</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}

export const SIZES = [
  { id: "full", width: null },
  { id: "tablet", width: 768 },
  { id: "phone", width: 375 },
] as const;

/** The page as it looks right now. Every keystroke restyles it without a reload, so the scroll position is kept. */
function CssPreview({ html, css }: { html: string; css: string }) {
  const t = useTranslations("course.css");
  const frame = useRef<HTMLIFrameElement>(null);
  const [size, setSize] = useState<(typeof SIZES)[number]["id"]>("full");
  const width = SIZES.find((x) => x.id === size)!.width;

  useEffect(() => setPageCss(frame.current, css), [css]);

  return (
    <section className="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-paper-3">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-3 px-5 py-3">
        <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-forest-700">{t("preview")}</h2>
        <div role="group" aria-label={t("size")} className="flex gap-1 rounded-full bg-paper-2 p-1">
          {SIZES.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={size === x.id}
              onClick={() => setSize(x.id)}
              className={`rounded-full px-3 py-1 pointer-coarse:min-h-10 text-xs font-semibold transition-colors ${
                size === x.id ? "bg-forest-700 text-white" : "text-ink-muted hover:text-forest-700"
              }`}
            >
              {t(`sizes.${x.id}`)}
            </button>
          ))}
        </div>
      </header>
      <div className="overflow-x-auto bg-paper-2">
        <iframe
          ref={frame}
          title={t("preview")}
          sandbox="allow-same-origin"
          srcDoc={cssPage(html)}
          onLoad={() => setPageCss(frame.current, css)}
          className="mx-auto block h-[26rem] resize-y bg-white"
          style={width ? { width, maxWidth: "none" } : { width: "100%" }}
        />
      </div>
    </section>
  );
}

/** Checklist labels are one line of text with `code` spans. */
export function inlineCode(label: string): ReactNode {
  return label.split("`").map((part, i) =>
    i % 2 ? (
      <code key={i} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] text-gold-100">
        {part}
      </code>
    ) : (
      part
    ),
  );
}
