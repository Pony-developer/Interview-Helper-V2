"use client";

import { LogicWorkbook } from "@/components/logic/LogicWorkbook";
import { LOGIC_KINDS, passingLogicOutput, readLogicSpec, type LogicKind, type LogicSpec } from "@/lib/logic";
import { logicDemo } from "@/lib/logic/demo";
import { ExerciseEditor, type ExerciseFormat } from "../exercise/ExerciseEditor";
import { LOGIC_FORMS } from "./section-forms";

const KIND_LABELS: Record<LogicKind, string> = {
  "truth-table": "Truth table to fill in",
  formula: "Write or simplify a condition",
  assign: "Find values that satisfy rules",
  proof: "Proof, step by step",
  world: "Small world with quantifiers",
  venn: "Venn diagram to shade",
  grid: "Logic grid puzzle",
  order: "Put lines in order",
  table: "Table with blanks (traces, decision tables)",
  answer: "Short answer or estimate",
  choice: "One or several right options",
  sort: "Sort into groups",
  match: "Match pairs",
  bisect: "Bisection with a test budget",
  probe: "Discover a hidden rule",
};

const FORMAT: ExerciseFormat<LogicSpec> = {
  kinds: LOGIC_KINDS,
  labels: KIND_LABELS,
  forms: LOGIC_FORMS,
  read: readLogicSpec,
  passing: passingLogicOutput,
  demo: logicDemo,
  play: (spec) => <LogicWorkbook spec={spec} initial={{}} />,
  source: "src/lib/logic/spec.ts",
};

/** Editor of a logic exercise: see ExerciseEditor. */
export function LogicExerciseEditor(props: { setup: string; onChange: (setup: string) => void; onExpected: (output: string) => void }) {
  return <ExerciseEditor format={FORMAT} {...props} />;
}
