"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Workbook, type Play, type WorkbookProps } from "@/components/exercise/Workbook";
import { checkEnglish, localize, type EnglishSpec, type Section } from "@/lib/english";
import { Match, Sort } from "./Boards";
import { Cloze, FormsTable, PickWord, WordBank } from "./GapText";
import { Dictation, KeyWord, MultipleChoice, Prompts, Rewrite } from "./Items";
import { rich } from "./parts";
import { Dialogue, Writing } from "./Production";
import { FindError, InsertWord, Unscramble } from "./Tiles";

/* eslint-disable @typescript-eslint/no-explicit-any -- each playground narrows its own section */
const PLAYGROUNDS: Record<Section["kind"], (p: Play & { section: any }) => ReactNode> = {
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

/** An English exercise: its sections, each in its own playground, and one "Check" for all of them. */
export function EnglishWorkbook({ spec, ...props }: WorkbookProps & { spec: EnglishSpec }) {
  const t = useTranslations("course.english");
  const locale = useLocale() === "uk" ? "uk" : "en";
  return (
    <Workbook
      {...props}
      sections={spec.sections}
      check={(answers) => checkEnglish(spec, answers)}
      head={(s) => ({ title: rich(localize(s.instructions, locale)), example: s.example ? rich(s.example) : undefined, kind: t(`kinds.${s.kind}`) })}
      play={(section, play) => {
        const Playground = PLAYGROUNDS[section.kind];
        return <Playground section={section} {...play} />;
      }}
    />
  );
}
