"use client";

import { useTranslations } from "next-intl";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { submitBrowserPracticeAction, type PracticeOutcome } from "@/app/actions/course";
import { EnglishWorkbook, parseAnswers } from "@/components/english/EnglishWorkbook";
import { useRouter } from "@/i18n/navigation";
import { parseEnglishSpec, type EnglishAnswers } from "@/lib/english";
import { CertificateEarned } from "./CertificateMeter";
import { readDraft, writeDraft } from "./CssPracticeSlide";

/**
 * An English practice: the exercise (src/lib/english) is played in the browser, and the checklist of
 * right and wrong items is graded on the server like any other practice output. The learner's answers
 * are the practice's "code", so a signed-in learner resumes where they stopped.
 */
type Props = {
  slideId: string;
  /** The exercise as JSON (EnglishSpec). */
  setup: string;
  savedCode: string | null;
  maxScore: number;
  signedIn: boolean;
  signInNote: ReactNode;
};

const noop = () => () => {};

export function EnglishPracticeSlide(props: Props) {
  const t = useTranslations("course.english");
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  if (!hydrated) return <div aria-hidden className="h-[28rem] animate-pulse rounded-3xl bg-paper-2" />;
  const spec = parseEnglishSpec(props.setup);
  if (!spec) return <p role="alert">{t("broken")}</p>;
  return <EnglishPractice {...props} spec={spec} />;
}

function EnglishPractice({ slideId, spec, savedCode, maxScore, signedIn, signInNote }: Props & { spec: NonNullable<ReturnType<typeof parseEnglishSpec>> }) {
  const t = useTranslations("course.english");
  const router = useRouter();
  const [initial] = useState(() => parseAnswers(readDraft(slideId) ?? savedCode));
  const [outcome, setOutcome] = useState<PracticeOutcome | null>(null);
  const [failure, setFailure] = useState(false);

  function keep(answers: EnglishAnswers) {
    const code = JSON.stringify(answers);
    writeDraft(slideId, code === "{}" ? null : code);
  }

  async function submit(run: { output: string }, answers: EnglishAnswers) {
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

  return (
    <div className="space-y-5">
      <EnglishWorkbook
        spec={spec}
        initial={initial}
        onChange={keep}
        onCheck={submit}
        status={
          failure ? (
            t("server")
          ) : outcome?.passed ? (
            <>
              {t("score", { score: outcome.score, max: maxScore })}
              {outcome.saved ? ` · ${t("saved")}` : null}
            </>
          ) : signedIn ? null : (
            signInNote
          )
        }
      />
      {outcome?.certificate?.new ? <CertificateEarned id={outcome.certificate.id} /> : null}
    </div>
  );
}
