"use client";

import { useTranslations } from "next-intl";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { submitBrowserPracticeAction, type PracticeOutcome } from "@/app/actions/course";
import { parseAnswers, type Answers, type WorkbookProps } from "@/components/exercise/Workbook";
import { useRouter } from "@/i18n/navigation";
import { CertificateEarned } from "./CertificateMeter";
import { readDraft, writeDraft } from "./CssPracticeSlide";

export type ExerciseSlideProps = {
  slideId: string;
  /** The exercise as JSON. */
  setup: string;
  savedCode: string | null;
  maxScore: number;
  signedIn: boolean;
  signInNote: ReactNode;
};

const noop = () => () => {};

/**
 * A practice made of exercises (English, logic): it is played in the browser, and the checklist of right and
 * wrong items is graded on the server like any other practice output. The learner's answers are the practice's
 * "code", so a signed-in learner resumes where they stopped. `parse` returns null for a broken exercise.
 */
export function ExercisePracticeSlide<S>({ parse, workbook, ...props }: ExerciseSlideProps & { parse: (setup: string) => S | null; workbook: (spec: S, props: WorkbookProps) => ReactNode }) {
  const t = useTranslations("course.english");
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  if (!hydrated) return <div aria-hidden className="h-[28rem] animate-pulse rounded-3xl bg-paper-2" />;
  return <ExercisePractice {...props} parse={parse} workbook={workbook} broken={<p role="alert">{t("broken")}</p>} />;
}

function ExercisePractice<S>({
  slideId,
  setup,
  savedCode,
  maxScore,
  signedIn,
  signInNote,
  parse,
  workbook,
  broken,
}: ExerciseSlideProps & { parse: (setup: string) => S | null; workbook: (spec: S, props: WorkbookProps) => ReactNode; broken: ReactNode }) {
  const t = useTranslations("course.english");
  const router = useRouter();
  const [spec] = useState(() => parse(setup));
  const [initial] = useState(() => parseAnswers(readDraft(slideId) ?? savedCode));
  const [outcome, setOutcome] = useState<PracticeOutcome | null>(null);
  const [failure, setFailure] = useState(false);

  function keep(answers: Answers) {
    const code = JSON.stringify(answers);
    writeDraft(slideId, code === "{}" ? null : code);
  }

  async function submit(run: { output: string }, answers: Answers) {
    setFailure(false);
    const res = await submitBrowserPracticeAction(slideId, JSON.stringify(answers), run.output);
    if (!res.ok) {
      setFailure(true);
      setOutcome(null);
      return;
    }
    setOutcome(res.outcome);
    if (res.outcome?.saved) router.refresh();
  }

  if (!spec) return broken;
  return (
    <div className="space-y-5">
      {workbook(spec, {
        initial,
        onChange: keep,
        onCheck: submit,
        status: failure ? (
          t("server")
        ) : outcome?.passed ? (
          <>
            {t("score", { score: outcome.score, max: maxScore })}
            {outcome.saved ? ` · ${t("saved")}` : null}
          </>
        ) : signedIn ? null : (
          signInNote
        ),
      })}
      {outcome?.certificate?.new ? <CertificateEarned id={outcome.certificate.id} /> : null}
    </div>
  );
}
