import { passingEnglishOutput, readEnglishSpec, type EnglishSpecInput } from "@/lib/english";
import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

/**
 * An English practice slide: the exercise is played and checked in the learner's browser (src/lib/english),
 * and the expected result is worked out from the exercise itself, so it can't go stale. Throws on an
 * invalid exercise, so a mistake fails the build and the tests instead of reaching learners.
 */
export function englishPractice(p: { slug: string; title: Localized; exercise: EnglishSpecInput; maxScore?: number }): SlideDef {
  const { spec, errors } = readEnglishSpec(p.exercise);
  if (!spec) throw new Error(`english practice ${p.slug}:\n${errors.join("\n")}`);
  return {
    kind: "practice",
    slug: p.slug,
    title: p.title,
    language: "english",
    setup: JSON.stringify(p.exercise),
    starter: "",
    solution: "",
    expectedOutput: passingEnglishOutput(spec),
    maxScore: p.maxScore ?? 5,
  };
}
