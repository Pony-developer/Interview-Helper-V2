import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

type Check = { id: string; label: Localized; rules: string[] };

/** One line of a CSS practice's checklist. The rules are described in src/lib/css-check. */
export const check = (id: string, label: Localized, ...rules: string[]): Check => ({ id, label, rules });

/**
 * A CSS practice: the learner styles `html`, and the browser renders the page and checks it
 * (src/lib/css-check). Check every solution and starter in a real browser with:
 *   npx tsx scripts/verify-css-practice.ts
 * The task text lives in content/course-modules/css/<slug>.<en|uk>.md.
 */
export function cssPractice(p: {
  slug: string;
  title: Localized;
  html: string;
  starter?: string;
  solution: string;
  checks: Check[];
  maxScore?: number;
}): SlideDef {
  return {
    kind: "practice",
    language: "css",
    slug: p.slug,
    title: p.title,
    setup: JSON.stringify({ html: p.html, checks: p.checks }),
    starter: p.starter ?? "/* Write your styles here */\n",
    solution: p.solution,
    expectedOutput: p.checks.map((c) => `[x] ${c.id}`).join("\n"),
    maxScore: p.maxScore ?? 5,
  };
}
