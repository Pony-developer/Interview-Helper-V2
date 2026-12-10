import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

/**
 * A JavaScript practice, run in a Web Worker in the learner's browser (src/lib/runner/js.ts) and graded by
 * what console.log prints. Check every solution and starter, or rewrite the expected outputs, with:
 *   npx tsx scripts/verify-js-practice.ts [--write]
 * The task text in content/course-modules/javascript/<slug>.<en|uk>.md also shows the expected output.
 */
export function jsPractice(p: {
  slug: string;
  title: Localized;
  starter: string;
  solution: string;
  expectedOutput: string;
  maxScore?: number;
}): SlideDef {
  return { kind: "practice", language: "javascript", maxScore: 5, ...p };
}
