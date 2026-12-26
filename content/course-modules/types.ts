/**
 * Authored course structure. A course has modules; a module has slides.
 * Lecture and practice text lives next to the definition as Markdown:
 *   content/course-modules/<course>/<slide-slug>.<en|uk>.md
 * The loader (src/lib/content/course-loader.ts) reads those files and validates everything.
 */
export type Localized = { en: string; uk: string };

export type QuizQuestionDef = {
  id: string;
  mode: "single" | "multi";
  prompt: Localized;
  options: { id: string; text: Localized }[];
  /** Option ids that make the answer fully correct. Sent to the browser only after the learner submits the quiz. */
  correct: string[];
  /** The full answer with its reasons, shown after the learner submits. Keeps the correct option as short as the others. */
  note?: Localized;
};

export type SlideDef =
  | { kind: "lecture"; slug: string; title: Localized }
  | { kind: "quiz"; slug: string; title: Localized; questions: QuizQuestionDef[] }
  | {
      kind: "practice";
      slug: string;
      title: Localized;
      /**
       * "csharp" runs on Wandbox; "sql" runs on PostgreSQL (PGlite) in the learner's browser; "git" runs on the
       * Git simulator (src/lib/git-sim) in the browser and is graded by the final repository snapshot; "config"
       * is a DevOps file (Dockerfile, YAML, Terraform…) graded in the browser by a checklist (src/lib/config-check);
       * "javascript" runs in a Web Worker in the browser (src/lib/runner/js.ts); "typescript" runs there too, after
       * its types are erased (src/lib/runner/ts.ts), and is graded by its output, not by a type check; "python" runs on
       * Pyodide in a Web Worker (src/lib/runner/python.ts); "css" styles a page that the
       * browser renders and checks (src/lib/css-check); "html" is markup that the browser parses and checks
       * (src/lib/html-check); "crm" is work in the Dynamics CRM emulator (src/lib/crm-sim), graded by a checklist;
       * "english" is a language exercise played in the browser (src/lib/english): gap fills, matching, dialogues…; "logic" is an exercise in reasoning
       * played there too (src/lib/logic): truth tables, proofs, small worlds, logic grids…
       */
      language: "csharp" | "sql" | "git" | "config" | "javascript" | "typescript" | "python" | "css" | "html" | "crm" | "english" | "logic";
      /**
       * SQL: creates the tables and data the task works on. Git: shell and git commands that build the starting
       * repository. Shown to the learner, run before their code. Config: the checklist as JSON (ConfigSpec).
       * CSS: the HTML and the checklist as JSON (CssSpec). HTML: the checklist as JSON (HtmlSpec).
       * CRM: the environment and the checklist as JSON (CrmSpec). English and logic: the exercise as JSON (EnglishSpec, LogicSpec).
       */
      setup?: string;
      /** Code the editor starts with. */
      starter: string;
      /** Reference solution, used to verify `expectedOutput`. Never sent to the browser. */
      solution: string;
      /** Exact program output that passes. Never sent to the browser. */
      expectedOutput: string;
      maxScore?: number;
    };

export type ModuleDef = { slug: string; title: Localized; slides: SlideDef[] };
