import { passingLogicOutput, readLogicSpec, type LogicSpecInput } from "@/lib/logic";
import { jsPractice } from "../javascript-modules/shared";
import type { Localized, ModuleDef, QuizQuestionDef, SlideDef } from "../types";

/**
 * Helpers of the course "Logic and Thinking for Programmers". The course is taught in English, so a title or a
 * question is written once and shown in both interface languages.
 */
export const T = (text: string): Localized => ({ en: text, uk: text });

export const lecture = (slug: string, title: string): SlideDef => ({ kind: "lecture", slug, title: T(title) });

export const module_ = (slug: string, title: string, slides: SlideDef[]): ModuleDef => ({ slug, title: T(title), slides });

/**
 * A logic practice: the exercise is played and checked in the learner's browser (src/lib/logic), and the expected
 * result is worked out from the exercise itself, so it can't go stale. Throws on an invalid exercise, so a mistake
 * fails the build and the tests instead of reaching learners.
 */
export function practice(slug: string, title: string, sections: LogicSpecInput["sections"], maxScore = 5): SlideDef {
  const exercise: LogicSpecInput = { sections };
  const { spec, errors } = readLogicSpec(exercise);
  if (!spec) throw new Error(`logic practice ${slug}:\n${errors.join("\n")}`);
  return { kind: "practice", slug, title: T(title), language: "logic", setup: JSON.stringify(exercise), starter: "", solution: "", expectedOutput: passingLogicOutput(spec), maxScore };
}

/** A JavaScript practice; `expectedOutput` is written by `npx tsx scripts/verify-js-practice.ts --write`. */
export const js = (p: { slug: string; title: string; starter: string; solution: string; expectedOutput: string }): SlideDef => jsPractice({ ...p, title: T(p.title) });

const LETTERS = "abcdefgh";

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * A quiz. Right options start with "*"; several of them make the question multiple choice. The options are put
 * into a fixed but scrambled order, so the right one isn't always in the place where the author likes to write it.
 * "*short ¦ full" shows the short form as the option and the full answer after the check; the order depends on the
 * full form only, so shortening an option doesn't change the ids that learners' saved answers refer to.
 */
export function quiz(slug: string, title: string, questions: [prompt: string, ...options: string[]][]): SlideDef {
  return {
    kind: "quiz",
    slug,
    title: T(title),
    questions: questions.map(([prompt, ...raw], n): QuizQuestionDef => {
      const parsed = raw.map((text) => {
        const [short, full] = text.split(" ¦ ");
        return { short, key: full ? `*${full}` : short, full };
      });
      const options = parsed.sort((a, b) => hash(prompt + a.key) - hash(prompt + b.key));
      const correct = options.flatMap((o, i) => (o.short.startsWith("*") ? [LETTERS[i]] : []));
      if (!correct.length || correct.length === options.length || new Set(options.map((o) => o.short)).size !== options.length) throw new Error(`logic quiz ${slug}, question ${n + 1}: mark the right options with *`);
      const note = options.find((o) => o.full)?.full;
      return { id: `${slug}-${n + 1}`, mode: correct.length > 1 ? "multi" : "single", prompt: T(prompt), options: options.map((o, i) => ({ id: LETTERS[i], text: T(o.short.replace(/^\*/, "")) })), correct, ...(note ? { note: T(note) } : {}) };
    }),
  };
}
