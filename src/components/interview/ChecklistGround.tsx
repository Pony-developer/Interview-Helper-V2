"use client";

import type { Ref } from "react";
import { CrmPracticeSlide } from "@/components/courses/player/CrmPracticeSlide";
import { CssPracticeSlide } from "@/components/courses/player/CssPracticeSlide";
import { HtmlPracticeSlide } from "@/components/courses/player/HtmlPracticeSlide";
import type { OutputPractice } from "@/lib/playground/frameworks";
import type { OutputGroundHandle } from "./OutputGround";

/**
 * A CSS, HTML or CRM practice as an interview step: the course's own practice screen (editor, preview or
 * emulator, and the checklist) in interview mode. Nothing is scored here: the runner calls `run()` through
 * the handle, which checks the work in the browser and returns the checklist result to submit.
 */
export function ChecklistGround({
  itemId,
  practice,
  storageKey,
  disabled,
  ref,
}: {
  itemId: string;
  practice: OutputPractice;
  storageKey: string;
  disabled?: boolean;
  ref?: Ref<OutputGroundHandle>;
}) {
  const props = {
    slideId: itemId,
    setup: practice.setup ?? "",
    starter: practice.starter,
    savedCode: null,
    maxScore: 0,
    signedIn: true,
    signInNote: null,
    interview: { handleRef: ref, storageKey, disabled },
  };
  if (practice.language === "css") return <CssPracticeSlide {...props} />;
  if (practice.language === "html") return <HtmlPracticeSlide {...props} />;
  return <CrmPracticeSlide {...props} />;
}
