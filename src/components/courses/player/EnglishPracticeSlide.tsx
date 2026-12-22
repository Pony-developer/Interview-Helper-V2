"use client";

import { EnglishWorkbook } from "@/components/english/EnglishWorkbook";
import { parseEnglishSpec } from "@/lib/english";
import { ExercisePracticeSlide, type ExerciseSlideProps } from "./ExercisePracticeSlide";

/** An English practice: the exercise (src/lib/english) is played and checked in the learner's browser. */
export function EnglishPracticeSlide(props: ExerciseSlideProps) {
  return <ExercisePracticeSlide {...props} parse={parseEnglishSpec} workbook={(spec, p) => <EnglishWorkbook spec={spec} {...p} />} />;
}
