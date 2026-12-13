import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

/**
 * The C# practices of the "Algorithms and Data Structures" course run on Wandbox with Mono (C# 7), so they use
 * plain C# 7 and the APIs Mono has: no records, switch expressions, ranges, `PriorityQueue<,>`, `TryPop`,
 * `GetValueOrDefault` or `Contains(char)`. Check them with
 *   npx tsx scripts/verify-course-practice.ts algorithms
 * The task text in content/course-modules/algorithms/<slug>.<en|uk>.md also shows the expected output.
 */
export function csPractice(p: {
  slug: string;
  title: Localized;
  starter: string;
  solution: string;
  expectedOutput: string;
  maxScore?: number;
}): SlideDef {
  return { kind: "practice", language: "csharp", maxScore: 5, ...p };
}

const USINGS = "using System;\nusing System.Collections.Generic;\nusing System.Linq;\nusing System.Text;";

/**
 * A whole program: optional top-level `types`, then `class Program` with the learner's `members` (static
 * methods) and `Main`. The starter and the solution differ only in what they pass as `types` and `members`.
 */
export function program(o: { types?: string; members: string; main: string }): string {
  const types = o.types ? `\n${o.types.trim()}\n` : "";
  return `${USINGS}\n${types}\nclass Program\n{\n${indent(o.members.trim(), 4)}\n\n    static void Main()\n    {\n${indent(o.main.trim(), 8)}\n    }\n}\n`;
}

const indent = (code: string, n: number) =>
  code
    .split("\n")
    .map((line) => (line.trim() ? " ".repeat(n) + line : ""))
    .join("\n");
