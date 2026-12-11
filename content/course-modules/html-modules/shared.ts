import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

type Check = { id: string; label: Localized; rules: string[] };

/** One line of an HTML practice's checklist. The rules are described in src/lib/html-check. */
export const check = (id: string, label: Localized, ...rules: string[]): Check => ({ id, label, rules });

/**
 * An HTML practice: the learner writes markup, and the browser parses and checks it (src/lib/html-check).
 * Every solution and starter is checked by tests/unit/html-practice.test.ts.
 * The task text lives in content/course-modules/html/<slug>.<en|uk>.md.
 */
export function htmlPractice(p: {
  slug: string;
  title: Localized;
  starter?: string;
  solution: string;
  checks: Check[];
  maxScore?: number;
}): SlideDef {
  return {
    kind: "practice",
    language: "html",
    slug: p.slug,
    title: p.title,
    setup: JSON.stringify({ checks: p.checks }),
    starter: p.starter ?? "<!-- Write your HTML here -->\n",
    solution: p.solution,
    expectedOutput: p.checks.map((c) => `[x] ${c.id}`).join("\n"),
    maxScore: p.maxScore ?? 5,
  };
}
