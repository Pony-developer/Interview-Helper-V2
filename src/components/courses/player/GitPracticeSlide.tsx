"use client";

import { CheckCircle2, FileCode2, FolderGit2, Play, RotateCcw, TerminalSquare, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import { submitBrowserPracticeAction, type PracticeOutcome } from "@/app/actions/course";
import { CodeEditor } from "@/components/admin/CodeEditor";
import { GitWorkbench, useGitSession } from "@/components/git/GitWorkbench";
import { Link, useRouter } from "@/i18n/navigation";
import { scriptLines, snapshot } from "@/lib/git-sim";
import { CertificateEarned } from "./CertificateMeter";

const draftKey = (slideId: string) => `assay:course-draft:${slideId}`;

function readDraft(slideId: string) {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(draftKey(slideId));
  } catch {
    return null;
  }
}

function writeDraft(slideId: string, code: string | null) {
  try {
    if (code === null) window.localStorage.removeItem(draftKey(slideId));
    else window.localStorage.setItem(draftKey(slideId), code);
  } catch {
    /* storage unavailable: the draft just isn't kept */
  }
}

/**
 * A Git practice: the task's setup script builds a repository in the simulator, the learner types
 * commands in a terminal (or edits them as a script), and "Check" grades the repository's snapshot.
 * The commands typed so far are the "code": they are saved and replayed on the next visit.
 */
type Props = {
  slideId: string;
  setup: string;
  starter: string;
  savedCode: string | null;
  maxScore: number;
  /** Signed-in learners get their score saved; anyone can practise. */
  signedIn: boolean;
  signInNote: ReactNode;
};

const noop = () => () => {};

/** Mounts on the client only: the commands are replayed from a draft in localStorage. */
export function GitPracticeSlide(props: Props) {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  if (!hydrated) return <div aria-hidden className="h-[34rem] animate-pulse rounded-3xl bg-forest-900/90" />;
  return <GitPractice {...props} />;
}

function GitPractice({
  slideId,
  setup,
  starter,
  savedCode,
  maxScore,
  signedIn,
  signInNote,
}: Props) {
  const t = useTranslations("git.practice");
  const router = useRouter();
  const [initial] = useState(() => scriptLines(readDraft(slideId) ?? savedCode ?? starter));
  const session = useGitSession(setup, initial);
  const [mode, setMode] = useState<"terminal" | "script">("terminal");
  const [script, setScript] = useState(() => initial.join("\n"));
  const [outcome, setOutcome] = useState<PracticeOutcome | null>(null);
  const [checked, setChecked] = useState<string | null>(null);
  const [failure, setFailure] = useState(false);
  const [pending, startTransition] = useTransition();
  const commandsText = session.commands.join("\n");

  useEffect(() => {
    writeDraft(slideId, commandsText === scriptLines(starter).join("\n") ? null : commandsText);
  }, [slideId, commandsText, starter]);

  function check() {
    if (pending) return;
    const output = snapshot(session.repo);
    startTransition(async () => {
      setFailure(false);
      const res = await submitBrowserPracticeAction(slideId, commandsText, output);
      setChecked(output);
      if (!res.ok) {
        setFailure(true);
        setOutcome(null);
        return;
      }
      setOutcome(res.outcome);
      if (res.outcome?.saved) router.refresh();
    });
  }

  function startOver() {
    session.reset(scriptLines(starter));
    setScript(scriptLines(starter).join("\n"));
    setOutcome(null);
    setChecked(null);
  }

  function runScriptMode() {
    session.reset(scriptLines(script));
    setOutcome(null);
    setChecked(null);
    setMode("terminal");
  }

  return (
    <div className="space-y-5">
      {setup.trim() ? (
        <details className="group overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-paper-3">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 font-semibold text-forest-700 marker:hidden sm:px-6">
            <FolderGit2 aria-hidden className="h-4 w-4 text-gold-600" />
            {t("setup")}
            <span className="ml-auto text-xs font-normal text-ink-muted group-open:hidden">{t("setupShow")}</span>
          </summary>
          <p className="border-t border-paper-3 px-5 pt-3 text-sm text-ink-muted sm:px-6">{t("setupNote")}</p>
          <pre className="max-h-96 overflow-auto bg-paper px-5 py-4 font-mono text-[0.8rem] leading-relaxed text-ink sm:px-6">{setup.trim()}</pre>
        </details>
      ) : null}

      <div className="rounded-3xl bg-forest-900 p-3 shadow-lift ring-1 ring-forest-800 sm:p-4">
        <div className="mb-3 flex flex-wrap items-center gap-2 px-1">
          <div role="tablist" aria-label={t("mode")} className="inline-flex rounded-full bg-white/10 p-1">
            {(
              [
                ["terminal", TerminalSquare, t("terminal")],
                ["script", FileCode2, t("script")],
              ] as const
            ).map(([key, Icon, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={mode === key}
                onClick={() => {
                  if (key === "script") setScript(commandsText);
                  setMode(key);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 pointer-coarse:min-h-10 text-xs font-semibold transition ${
                  mode === key ? "bg-gold-500 text-forest-950" : "text-forest-100 hover:text-white"
                }`}
              >
                <Icon aria-hidden className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={startOver}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 pointer-coarse:min-h-10 text-xs font-semibold text-forest-100 transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw aria-hidden className="h-3.5 w-3.5" />
            {t("startOver")}
          </button>
        </div>

        {mode === "terminal" ? (
          <GitWorkbench session={session} terminalHeight="24rem" />
        ) : (
          <div className="space-y-3">
            <p className="px-1 text-sm text-forest-100">{t("scriptNote")}</p>
            <div className="rounded-2xl bg-white p-1">
              <CodeEditor value={script} onChange={setScript} language="shell" rows={14} ariaLabel={t("scriptEditor")} />
            </div>
            <button
              type="button"
              onClick={runScriptMode}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Play aria-hidden className="h-4 w-4 fill-current" />
              {t("runScript")}
            </button>
          </div>
        )}

        <div className="mt-3 flex flex-col gap-3 border-t border-white/10 px-1 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-forest-200">
            {t("poweredBy")}{" "}
            <Link href="/git-playground" className="font-semibold text-gold-300 underline-offset-2 hover:underline">
              {t("playground")}
            </Link>
            {signedIn ? null : <> {signInNote}</>}
          </p>
          <button
            type="button"
            onClick={check}
            disabled={pending}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 font-bold text-forest-950 transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? <Loader2 aria-hidden className="h-4 w-4 animate-spin" /> : <CheckCircle2 aria-hidden className="h-4 w-4" />}
            {pending ? t("checking") : t("check")}
          </button>
        </div>
      </div>

      {!pending && outcome?.certificate?.new ? <CertificateEarned id={outcome.certificate.id} /> : null}

      {outcome || failure ? (
        <section aria-live="polite" className="overflow-hidden rounded-3xl bg-forest-950 text-forest-50 shadow-card">
          <header className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-gold-300">
              <TerminalSquare aria-hidden className="h-4 w-4" />
              {t("result")}
            </span>
            {outcome?.passed ? (
              <span className="rounded-full bg-gold-500 px-3 py-1 font-mono text-xs font-bold text-forest-950">
                {outcome.score}/{maxScore}
              </span>
            ) : null}
          </header>
          <div className="space-y-4 px-5 py-5">
            <p role="status" className={`font-semibold ${failure ? "text-gold-100" : outcome?.passed ? "text-gold-300" : "text-[#f4a39a]"}`}>
              {failure ? t("server") : outcome?.passed ? t("passed") : t("failed")}
              {outcome?.saved ? <span className="ml-2 font-normal text-forest-200">{t("saved")}</span> : null}
            </p>
            {checked && !outcome?.passed ? (
              <details>
                <summary className="cursor-pointer text-sm text-forest-200">{t("whatWasChecked")}</summary>
                <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-black/25 p-4 font-mono text-[0.78rem] leading-relaxed">{checked}</pre>
              </details>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
