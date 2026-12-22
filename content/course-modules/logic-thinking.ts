import { algorithmicThinking } from "./logic-thinking-modules/algorithmic";
import { argumentsAndProof } from "./logic-thinking-modules/arguments";
import { reasoningAtWork } from "./logic-thinking-modules/atwork";
import { booleanAlgebra } from "./logic-thinking-modules/boolean";
import { debugging } from "./logic-thinking-modules/debugging";
import { fallacies } from "./logic-thinking-modules/fallacies";
import { finalModule } from "./logic-thinking-modules/final";
import { foundations } from "./logic-thinking-modules/foundations";
import { predicates } from "./logic-thinking-modules/predicates";
import { probability } from "./logic-thinking-modules/probability";
import { programs } from "./logic-thinking-modules/programs";
import { proofAndInduction } from "./logic-thinking-modules/proof";
import { propositional } from "./logic-thinking-modules/propositional";
import { puzzles } from "./logic-thinking-modules/puzzles";
import { sets } from "./logic-thinking-modules/sets";
import { problemSolving } from "./logic-thinking-modules/solving";
import { specifications } from "./logic-thinking-modules/specifications";
import type { ModuleDef } from "./types";

/** "Logic and Thinking for Programmers". Taught in English; the texts are in ./logic-thinking/<slide>.en.md. */
export const logicModules: ModuleDef[] = [
  foundations,
  propositional,
  booleanAlgebra,
  argumentsAndProof,
  predicates,
  sets,
  proofAndInduction,
  programs,
  specifications,
  problemSolving,
  algorithmicThinking,
  puzzles,
  debugging,
  probability,
  fallacies,
  reasoningAtWork,
  finalModule,
];
