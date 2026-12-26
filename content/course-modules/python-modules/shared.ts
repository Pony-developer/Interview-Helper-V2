import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

/** Python source as it is written: backslashes aren't escapes for TypeScript, except before a backtick or `${`. */
export const py = (strings: TemplateStringsArray, ...values: string[]) => String.raw(strings, ...values).replace(/\\(`|\$\{)/g, "$1");

/**
 * A Python practice: one program that runs on Pyodide in the learner's browser (src/lib/runner/python.ts) and is
 * graded by what it prints. Check every solution and starter, or rewrite the expected outputs, with:
 *   npx tsx scripts/verify-python-practice.ts [--write]
 */
export function pyPractice(p: { slug: string; title: Localized; starter: string; solution: string; expectedOutput: string; maxScore?: number }): SlideDef {
  return { kind: "practice", language: "python", maxScore: 5, ...p };
}
