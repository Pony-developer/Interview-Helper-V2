import { vectorsModule } from "./ai-math-modules/vectors";
import { matricesModule } from "./ai-math-modules/matrices";
import { decompositionsModule } from "./ai-math-modules/decompositions";
import { calculusModule } from "./ai-math-modules/calculus";
import { probabilityModule } from "./ai-math-modules/probability";
import { distributionsModule } from "./ai-math-modules/distributions";
import { statisticsModule } from "./ai-math-modules/statistics";
import { informationModule } from "./ai-math-modules/information";
import { optimizationModule } from "./ai-math-modules/optimization";
import { finalModule } from "./ai-math-modules/final";
import type { ModuleDef } from "./types";

/**
 * The "Math for AI" course: linear algebra, calculus, probability, statistics, information theory and optimization
 * for programmers. Lecture and task texts live in content/course-modules/ai-math/<slide>.<en|uk>.md. Formulas are
 * written in plain Unicode text, next to the Python code that computes them. Practices are Python with NumPy; check
 * them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output, which
 * ai-math-modules/course.test.ts checks.
 */
export const aiMathModules: ModuleDef[] = [
  vectorsModule,
  matricesModule,
  decompositionsModule,
  calculusModule,
  probabilityModule,
  distributionsModule,
  statisticsModule,
  informationModule,
  optimizationModule,
  finalModule,
];
