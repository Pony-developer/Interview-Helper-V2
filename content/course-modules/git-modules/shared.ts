import type { Localized, QuizQuestionDef, SlideDef } from "../types";

export const L = (en: string, uk: string): Localized => ({ en, uk });

/** The starter of every Git practice: a comment, so the learner starts with no commands. */
export const START = "# Type the commands in the terminal, or write them here one per line\n";

const LETTERS = "abcdefgh";

/** A quiz question; `correct` lists option letters (a, b, c…). One letter makes it single choice. `note` is the full answer shown after grading. */
export function q(id: string, prompt: Localized, options: Localized[], correct: string | string[], note?: Localized): QuizQuestionDef {
  const answers = Array.isArray(correct) ? correct : [correct];
  return {
    id,
    mode: Array.isArray(correct) ? "multi" : "single",
    prompt,
    options: options.map((text, i) => ({ id: LETTERS[i], text })),
    correct: answers,
    ...(note ? { note } : {}),
  };
}

/**
 * A Git practice graded by the repository snapshot. `expectedOutput` is written by
 *   npx tsx scripts/verify-git-practice.ts --write
 */
export function gitPractice(p: { slug: string; title: Localized; setup: string; solution: string; expectedOutput: string; maxScore?: number }): SlideDef {
  return { kind: "practice", language: "git", starter: START, maxScore: 5, ...p };
}

export const lecture = (slug: string, title: Localized): SlideDef => ({ kind: "lecture", slug, title });
export const quiz = (slug: string, title: Localized, questions: QuizQuestionDef[]): SlideDef => ({ kind: "quiz", slug, title, questions });
