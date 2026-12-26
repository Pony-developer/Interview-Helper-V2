/** Form state shared by the course admin pages (server reads) and editors (client). */
export type Loc = { en: string; uk: string };
export type SlideKind = "lecture" | "quiz" | "practice";
export type Source = "seed" | "admin";

export type CourseFormState = {
  slug: string;
  title: Loc;
  summary: Loc;
  topics: Loc[];
  published: boolean;
  sortOrder: number;
};

export type QuestionForm = {
  id: string;
  mode: "single" | "multi";
  prompt: Loc;
  options: { id: string; text: Loc }[];
  correct: string[];
};

export type SlideFormState = {
  id: string | null;
  course: string;
  moduleId: string;
  slug: string;
  kind: SlideKind;
  title: Loc;
  body: Loc;
  questions: QuestionForm[];
  /** Practice: "csharp" runs on Wandbox; "sql" (PGlite), "git" (simulator), "config" (checklist), "javascript", "typescript" and "python" (worker), "css" (rendered page) "html" (checklist), "crm" (CRM emulator) and "english" (exercise playgrounds, src/lib/english) run in the browser. */
  language: "csharp" | "sql" | "git" | "config" | "javascript" | "typescript" | "python" | "css" | "html" | "crm" | "english" | "logic";
  /** SQL / Git practice: the script that creates the practice database or the starting repository. Config: the checklist (JSON). CSS: the HTML and the checklist (JSON). HTML: the checklist (JSON). CRM: the environment and the checklist (JSON). */
  setup: string;
  starter: string;
  solution: string;
  expectedOutput: string;
  maxScore: number;
};

export type AdminCourseStructure = {
  course: CourseFormState & { source: Source; updatedAt: string };
  modules: {
    id: string;
    slug: string;
    title: Loc;
    source: Source;
    /** `language`: the practice language, for practice slides. */
    slides: { id: string; slug: string; kind: SlideKind; title: string; maxScore: number; source: Source; language: SlideFormState["language"] | null }[];
  }[];
};

export const emptyLoc = (): Loc => ({ en: "", uk: "" });

export const newQuestion = (n: number): QuestionForm => ({
  id: `q${n}`,
  mode: "single",
  prompt: emptyLoc(),
  options: [
    { id: "a", text: emptyLoc() },
    { id: "b", text: emptyLoc() },
  ],
  correct: [],
});

export const CSHARP_STARTER = `using System;

class Program
{
    static void Main()
    {
        // Write your code here
    }
}
`;

export const SQL_STARTER = `-- Write your query here
`;

export const GIT_STARTER = `# Type the commands in the terminal, or write them here one per line
`;

export const CSS_STARTER = `/* Write your styles here */
`;

export const HTML_STARTER = `<!-- Write your HTML here -->
`;

export const CRM_STARTER = `# Work in the emulator, or write commands here one per line
`;

export const PY_STARTER = `# Write your code here
`;

export const JS_STARTER = `// Write your code here
`;

/** The practice language most of a course's practices use: a new practice starts with it. */
export function usualLanguage(data: AdminCourseStructure): SlideFormState["language"] {
  const counts = new Map<SlideFormState["language"], number>();
  for (const m of data.modules) for (const s of m.slides) if (s.language) counts.set(s.language, (counts.get(s.language) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "csharp";
}

export function newSlideState(kind: SlideKind, course: string, moduleId: string, language: SlideFormState["language"] = "csharp"): SlideFormState {
  return {
    id: null,
    course,
    moduleId,
    slug: "",
    kind,
    title: emptyLoc(),
    body: emptyLoc(),
    questions: kind === "quiz" ? [newQuestion(1)] : [],
    language,
    setup: "",
    starter: kind === "practice" && language === "csharp" ? CSHARP_STARTER : "",
    solution: kind === "practice" && language === "csharp" ? CSHARP_STARTER : "",
    expectedOutput: "",
    maxScore: kind === "practice" ? 5 : 0,
  };
}
