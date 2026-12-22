"use client";

import { EnglishWorkbook } from "@/components/english/EnglishWorkbook";
import { ENGLISH_KINDS, passingEnglishOutput, readEnglishSpec, type EnglishKind, type EnglishSpec } from "@/lib/english";
import { englishDemo } from "@/lib/english/demo";
import { ExerciseEditor, type ExerciseFormat } from "../exercise/ExerciseEditor";
import { SECTION_FORMS } from "./section-forms";

const KIND_LABELS: Record<EnglishKind, string> = {
  cloze: "Gap fill — type the answer",
  "word-bank": "Word bank — fill gaps from a list",
  "pick-word": "Choose the word — options inside the sentence",
  "multiple-choice": "A, B or C",
  sort: "Sort into groups",
  table: "Table of forms",
  prompts: "Make sentences from cues (with an optional fact card)",
  unscramble: "Word order — tiles",
  "insert-word": "Word position — click where it goes",
  "find-error": "Find and correct the mistake",
  rewrite: "Rewrite the sentence",
  "key-word": "Key word transformation (2–5 words)",
  match: "Match pairs",
  dialogue: "Dialogue — listen and answer",
  dictation: "Dictation — listen and write",
  writing: "Guided writing",
};

const FORMAT: ExerciseFormat<EnglishSpec> = {
  kinds: ENGLISH_KINDS,
  labels: KIND_LABELS,
  forms: SECTION_FORMS,
  read: readEnglishSpec,
  passing: passingEnglishOutput,
  demo: englishDemo,
  play: (spec) => <EnglishWorkbook spec={spec} initial={{}} />,
  source: "src/lib/english/spec.ts",
};

/** Editor of an English exercise: see ExerciseEditor. */
export function EnglishExerciseEditor(props: { setup: string; onChange: (setup: string) => void; onExpected: (output: string) => void }) {
  return <ExerciseEditor format={FORMAT} {...props} />;
}
