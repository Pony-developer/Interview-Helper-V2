import { passingEnglishOutput, readEnglishSpec, type EnglishSpecInput } from "@/lib/english";
import { L, q } from "../git-modules/shared";
import type { Localized, ModuleDef, QuizQuestionDef, SlideDef } from "../types";
import { englishIntermediatePlan, type PlannedModule } from "./plan";

export { L, q };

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

/** A quiz question about English: the options are English sentences, the same in both interface languages. */
export function qe(id: string, en: string, uk: string, options: string[], correct: string | string[]): QuizQuestionDef {
  return q(id, L(en, uk), options.map((o) => L(o, o)), correct);
}

/**
 * Builds a module of the planned course (./plan.ts). Slugs and titles come from the plan, a practice must use
 * exactly the playgrounds the plan gives it, and `module` refuses to build while a planned slide is missing.
 */
export function planned(moduleSlug: string, coursePlan: PlannedModule[] = englishIntermediatePlan) {
  const plan = coursePlan.find((m) => m.slug === moduleSlug);
  if (!plan) throw new Error(`english course: no planned module "${moduleSlug}"`);
  const find = <K extends "lecture" | "practice" | "quiz">(slug: string, kind: K) => {
    const s = plan.slides.find((x) => x.slug === slug);
    if (!s || s.kind !== kind) throw new Error(`english course: "${slug}" isn't a planned ${kind} of ${moduleSlug}`);
    return s as Extract<(typeof plan.slides)[number], { kind: K }>;
  };
  return {
    lecture: (slug: string): SlideDef => ({ kind: "lecture", slug, title: find(slug, "lecture").title }),
    practice: (slug: string, exercise: EnglishSpecInput): SlideDef => {
      const s = find(slug, "practice");
      const kinds = [...new Set(exercise.sections.map((x) => x.kind))].sort();
      const want = [...new Set(s.playgrounds)].sort();
      if (kinds.join() !== want.join()) throw new Error(`english course: ${slug} plans ${want.join(", ")} but uses ${kinds.join(", ")}`);
      return englishPractice({ slug, title: s.title, exercise });
    },
    quiz: (slug: string, questions: QuizQuestionDef[]): SlideDef => ({ kind: "quiz", slug, title: find(slug, "quiz").title, questions }),
    module: (slides: SlideDef[]): ModuleDef => {
      const have = new Set(slides.map((s) => s.slug));
      const missing = plan.slides.filter((s) => !have.has(s.slug)).map((s) => s.slug);
      if (missing.length) throw new Error(`english course: ${moduleSlug} is missing ${missing.join(", ")}`);
      return { slug: plan.slug, title: plan.title, slides };
    },
  };
}
