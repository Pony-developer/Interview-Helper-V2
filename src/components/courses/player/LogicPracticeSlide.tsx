"use client";

import { LogicWorkbook } from "@/components/logic/LogicWorkbook";
import { parseLogicSpec } from "@/lib/logic";
import { ExercisePracticeSlide, type ExerciseSlideProps } from "./ExercisePracticeSlide";

/** A logic practice: the exercise (src/lib/logic) is played and checked in the learner's browser. */
export function LogicPracticeSlide(props: ExerciseSlideProps) {
  return <ExercisePracticeSlide {...props} parse={parseLogicSpec} workbook={(spec, p) => <LogicWorkbook spec={spec} {...p} />} />;
}
