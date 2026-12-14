import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

/**
 * A TypeScript practice. The learner's browser erases the types (src/lib/runner/ts.ts) and runs the result in
 * the JavaScript worker; it is graded by what console.log prints, not by a type check. Check every solution
 * and starter, or rewrite the expected outputs, with:
 *   npx tsx scripts/verify-js-practice.ts [--write]
 * The task text in content/course-modules/typescript/<slug>.<en|uk>.md also shows the expected output.
 */
export function tsPractice(p: {
  slug: string;
  title: Localized;
  starter: string;
  solution: string;
  expectedOutput: string;
  maxScore?: number;
}): SlideDef {
  return { kind: "practice", language: "typescript", maxScore: 5, ...p };
}
