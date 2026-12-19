import type { ModuleDef } from "../types";
import { top2027CssQuiz, top2027ExperienceQuiz, top2027JavascriptQuiz, top2027TypescriptQuiz } from "./top-2027-basics";
import {
  top2027NextActionsQuiz,
  top2027NextCachingQuiz,
  top2027NextRenderingQuiz,
  top2027NextRoutingQuiz,
  top2027ReactQuiz,
} from "./top-2027-react-next";
import { top2027ArchitectureQuiz, top2027DesignQuiz, top2027GitTestingQuiz, top2027HttpQuiz, top2027TasksQuiz } from "./top-2027-web";

/**
 * The top frontend interview questions of 2027: only the ones the earlier modules don't cover, so mostly
 * experience questions, Next.js (App Router, Server Components, caching, Server Actions), HTTP details,
 * architecture, tooling and coding tasks. One quiz per section, with a quiz question for each interview question.
 */
export const top2027Module: ModuleDef = {
  slug: "top-2027-interview-questions",
  title: { en: "Top questions of 2027", uk: "Топ питань 2027 року" },
  slides: [
    { kind: "lecture", slug: "top-2027-questions", title: { en: "Questions", uk: "Питання" } },
    top2027ExperienceQuiz,
    top2027CssQuiz,
    top2027JavascriptQuiz,
    top2027TypescriptQuiz,
    top2027ReactQuiz,
    top2027NextRoutingQuiz,
    top2027NextRenderingQuiz,
    top2027NextCachingQuiz,
    top2027NextActionsQuiz,
    top2027HttpQuiz,
    top2027ArchitectureQuiz,
    top2027GitTestingQuiz,
    top2027TasksQuiz,
    top2027DesignQuiz,
  ],
};
