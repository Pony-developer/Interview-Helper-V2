"use client";

import { Check, CheckCircle2, Circle, FileCode2, MonitorSmartphone, Play, RotateCcw, X, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useImperativeHandle, useState, useSyncExternalStore, useTransition, type KeyboardEvent, type ReactNode } from "react";
import { submitBrowserPracticeAction, type PracticeOutcome } from "@/app/actions/course";
import { CodeEditor } from "@/components/admin/CodeEditor";
import { CrmWorkbench } from "@/components/crm/CrmWorkbench";
import { useCrm } from "@/components/crm/useCrm";
import { Link, useRouter } from "@/i18n/navigation";
import { parseCrmSpec, splitCommands, type CrmRun, type CrmSpec } from "@/lib/crm-sim";
import { checkCrmInBrowser, type CrmFailure, type CrmStart } from "@/lib/crm-sim/client";
import { CRM_ANSWER_FILES } from "@/lib/playground/frameworks";
import { CertificateEarned } from "./CertificateMeter";
import { inlineCode, readDraft, writeDraft, type InterviewMode } from "./CssPracticeSlide";

/**
 * A CRM practice: the learner works in the Dynamics CRM emulator (src/lib/crm-sim) by clicking, by typing
 * commands, or by writing a query, a form script or a plug-in. A checklist says what has to be achieved; it
 * runs in the browser, and the server compares its result like any other practice output.
 */
type Props = {
  slideId: string;
  /** The checklist as JSON (CrmSpec). */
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
const LANGUAGES: Record<CrmSpec["mode"], { file: string; language: string }> = {
  app: { file: CRM_ANSWER_FILES.app, language: "shell" },
  webapi: { file: CRM_ANSWER_FILES.webapi, language: "shell" },
  fetch: { file: CRM_ANSWER_FILES.fetch, language: "html" },
  form: { file: CRM_ANSWER_FILES.form, language: "javascript" },
  plugin: { file: CRM_ANSWER_FILES.plugin, language: "javascript" },
};

/** Mounts on the client only: the work so far comes from a draft in localStorage. */
export function CrmPracticeSlide(props: Props) {
  const t = useTranslations("crm.practice");
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  if (!hydrated) return <div aria-hidden className="h-[34rem] animate-pulse rounded-3xl bg-forest-900/90" />;
  const spec = parseCrmSpec(props.setup);
  if (!spec) return <p role="alert">{t("server")}</p>;
  return <CrmPractice {...props} spec={spec} />;
}

/** The emulator right after the learner's code has been put into it. */
function startOf(spec: CrmSpec, code: string): CrmStart {
  const { checks: _, ...environment } = spec;
  if (spec.mode === "form" || spec.mode === "plugin") return { spec: environment, code, commands: spec.demo ?? [] };
  if (spec.mode === "fetch") return { spec: environment, commands: code.trim() ? [`FETCH ${code.trim()}`] : [] };
  return { spec: environment, commands: splitCommands(code) };
}

function CrmPractice({ slideId, spec, starter, savedCode, maxScore, signedIn, signInNote, interview }: Props & { spec: CrmSpec }) {
  const t = useTranslations("crm.practice");
  const locale = useLocale() === "uk" ? "uk" : "en";
  const router = useRouter();
  const inApp = spec.mode === "app";
  const [code, setCode] = useState(() => readDraft(slideId, interview) ?? savedCode ?? starter);
  // A saved answer isn't run on arrival when it's code: a broken script shouldn't greet the learner.
  const [initial] = useState<CrmStart>(() => (inApp ? startOf(spec, code) : startOf(spec, "")));
  const crm = useCrm(initial);
  const [mode, setMode] = useState<"app" | "script">("app");
  const [run, setRun] = useState<CrmRun | CrmFailure | null>(null);
  const [outcome, setOutcome] = useState<PracticeOutcome | null>(null);
  const [failure, setFailure] = useState(false);
  const [pending, startTransition] = useTransition();
  const { file, language } = LANGUAGES[spec.mode];

  // In the app, the commands typed and clicked so far are the answer.
  const clicked = inApp ? crm.commands.join("\n") : null;
  const answer = inApp && mode === "app" ? (clicked ?? "") : code;

  useEffect(() => {
    if (clicked !== null && mode === "app") writeDraft(slideId, clicked === splitCommands(starter).join("\n") ? null : clicked, interview);
  }, [slideId, clicked, starter, mode, interview]);

  function change(next: string) {
    setCode(next);
    writeDraft(slideId, next === starter ? null : next, interview);
  }

  function forget() {
    setRun(null);
    setOutcome(null);
    setFailure(false);
  }

  function reset() {
    change(starter);
    forget();
    crm.restart(inApp ? startOf(spec, starter) : startOf(spec, ""));
  }

  /** Puts the code into a fresh emulator, to look at the result. */
  function tryOut() {
    crm.restart(startOf(spec, code));
    if (inApp) setMode("app");
  }

  async function evaluate() {
    const result = await checkCrmInBrowser(spec, answer);
    setRun(result);
    return result;
  }

  useImperativeHandle(
    interview?.handleRef,
    () => ({
      run: async () => {
        if (!inApp || mode === "script") tryOut();
        const result = await evaluate();
        if (typeof result === "string") return { status: "unavailable", message: t(`failure.${result}`) };
        return result.ok
          ? { status: "ran", output: result.output, shown: result.output, error: null, label: null }
          : { status: "ran", output: null, shown: "", error: t("broken", { error: result.error }), label: "runtimeError" };
      },
      getFiles: () => ({ [file]: answer }),
    }),
  );

  function check() {
    if (pending || interview?.disabled) return;
    if (!inApp || mode === "script") tryOut();
    startTransition(async () => {
      setFailure(false);
      const result = await evaluate();
      if (interview) return;
      const output = typeof result === "object" && result.ok ? result.output : null;
      const res = await submitBrowserPracticeAction(slideId, answer, output);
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

  const checked = typeof run === "object" && run?.ok ? run : null;
  const results = new Map(checked?.results.map((r) => [r.id, r.ok]));
  const done = [...results.values()].filter(Boolean).length;
  const editing = !inApp || mode === "script";

  return (
    <div className="space-y-5">
      {spec.seed?.trim() || spec.plugins || spec.script ? (
        <details className="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-paper-3">
          <summary className="cursor-pointer px-5 py-4 font-semibold text-forest-700 sm:px-6">{t("setup")}</summary>
          <p className="border-t border-paper-3 px-5 pt-3 text-sm text-ink-muted sm:px-6">{t("setupNote")}</p>
          <pre className="max-h-96 overflow-auto bg-paper px-5 py-4 font-mono text-[0.8rem] leading-relaxed text-ink sm:px-6">
            {[spec.seed?.trim(), spec.script?.trim(), spec.plugins?.trim()].filter(Boolean).join("\n\n")}
          </pre>
        </details>
      ) : null}

      <div className="overflow-hidden rounded-3xl bg-forest-900 shadow-lift ring-1 ring-forest-800" onKeyDownCapture={onKeyDownCapture}>
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-2.5 sm:px-5">
          {inApp ? (
            <div role="tablist" aria-label={t("mode")} className="inline-flex rounded-full bg-white/10 p-1">
              {(
                [
                  ["app", MonitorSmartphone, t("app")],
                  ["script", FileCode2, t("commands")],
                ] as const
              ).map(([key, Icon, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={mode === key}
                  onClick={() => {
                    if (key === "script" && clicked !== null) change(clicked);
                    setMode(key);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 pointer-coarse:min-h-10 text-xs font-semibold transition ${mode === key ? "bg-gold-500 text-forest-950" : "text-forest-100 hover:text-white"}`}
                >
                  <Icon aria-hidden className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <span className="truncate rounded-md bg-white/10 px-2.5 py-1 font-mono text-xs text-forest-50">{file}</span>
          )}
          <button
            type="button"
            onClick={reset}
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 pointer-coarse:min-h-10 text-xs font-semibold text-forest-100 transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw aria-hidden className="h-3.5 w-3.5" />
            {t("reset")}
          </button>
        </div>

        <div className="space-y-3 p-2 sm:p-3">
          {editing ? (
            <>
              {inApp ? <p className="px-1 text-sm text-forest-100">{t("commandsNote")}</p> : null}
              <CodeEditor value={code} onChange={change} language={language} rows={inApp ? 10 : 14} ariaLabel={t("editor", { file })} />
              <button type="button" onClick={tryOut} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/20">
                <Play aria-hidden className="h-4 w-4 fill-current" />
                {t(`try.${spec.mode}`)}
              </button>
              {crm.codeError ? (
                <p role="alert" className="px-1 text-sm text-[#f4a39a]">
                  {crm.codeError}
                </p>
              ) : null}
            </>
          ) : null}
          {inApp && mode === "script" ? null : <CrmWorkbench crm={crm} toolsHeight={spec.mode === "fetch" || spec.mode === "webapi" ? "22rem" : "14rem"} />}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-xs leading-relaxed text-forest-200">
            {t("poweredBy")}
            {interview ? null : (
              <>
                {" "}
                <Link href="/crm-playground" className="font-semibold text-gold-300 underline-offset-2 hover:underline">
                  {t("playground")}
                </Link>
              </>
            )}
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
            {typeof run === "string" ? (
              <p className="font-semibold text-[#f4a39a]">{t(`failure.${run}`)}</p>
            ) : run && !run.ok ? (
              <p className="whitespace-pre-wrap break-words font-semibold text-[#f4a39a]">{t("broken", { error: run.error })}</p>
            ) : checked ? (
              <p className={`font-semibold ${checked.passed ? "text-gold-300" : "text-[#f4a39a]"}`}>
                {checked.passed ? t("passed") : t("failed", { done, total: spec.checks.length })}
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
                  <Icon aria-hidden className={`mt-1 h-4 w-4 shrink-0 ${ok === undefined ? "text-white/30" : ok ? "text-gold-400" : "text-[#f4a39a]"}`} />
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
