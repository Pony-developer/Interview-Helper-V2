/**
 * Course content reused as mock-interview tasks.
 *
 * `npm run seed:build` turns every quiz question and every practice slide of the courses below into an
 * interview task (the same copy the admin "Import from courses" page makes, but kept in sync with the
 * course on every seed). Each module of a listed course needs a rule, so new modules are never
 * silently left out: map it, or `skip` it.
 *
 * Tagging policy (enforced by tests/unit/content.test.ts through PRACTICE_SKILLS): a practice carries
 * only skills of its own language, so a frontend candidate who picks "recursion" never gets a C# program,
 * and a .NET candidate never gets a JavaScript program or a CSS layout. dynamics-crm is allowed with every
 * language: a Dynamics developer writes plug-ins in C#, queries, form scripts, web resources and works in
 * the app itself (the CRM emulator). Quizzes may
 * also carry a shared, language-neutral skill (sql, system-design, design-patterns…) when the module is
 * about that concept rather than the language. SQL practices run in the browser (PGlite) and use `sql`;
 * JavaScript practices run in the browser too (a Web Worker), and CSS, HTML and CRM practices are checked
 * in the browser by their checklist.
 * Config practices (Dockerfiles, YAML…) are never copied: the interview has no checker for them.
 */
import type { QuizDef } from "@/lib/content/schema";

export type SkillRef = QuizDef["skills"][number];
type Complexity = 1 | 2 | 3 | 4 | 5;
/** `slug` replaces the task slug of a practice, when `<course>-<slide>` is already taken by an authored task. */
type SlideOverride = { skills?: SkillRef[]; complexity?: Complexity; slug?: string } | "skip";

export type CourseTaskRule = {
  course: string;
  module: string;
  complexity: Complexity;
  /** Skills of every task from this module, the primary one first (it picks the "Ask for help" lecture). */
  skills: SkillRef[];
  /** Replaces `skills` for quiz questions. */
  quizSkills?: SkillRef[];
  /** Per-slide overrides, keyed by slide slug. */
  slides?: Record<string, SlideOverride>;
  skip?: boolean;
};

/** Skills that C# practices may carry. */
export const DOTNET_SKILLS = ["csharp", "dotnet", "aspnet-core", "linq", "dotnet-async"] as const;

/** Skills that JavaScript practices may carry. */
export const JS_SKILLS = [
  "javascript", "typescript", "nodejs", "dom-events", "browser-apis", "dynamics-crm",
  "async-javascript", "event-loop", "type-coercion", "closures-scope", "es-modules", "arrays-strings", "regex",
  "this-prototypes", "js-values-grammar", "iterators-generators", "js-metaprogramming", "modern-js-syntax",
  "js-classes", "js-collections", "js-engine-performance", "promise-internals", "error-handling",
  "scope-strict-mode", "async-cancellation", "unicode-strings", "immutability-copying", "dates-time",
  "json-serialization", "module-pattern", "event-emitters",
] as const;

/** The skills a practice may carry, by its language (see the tagging policy above). */
export const PRACTICE_SKILLS: Record<"csharp" | "sql" | "javascript" | "css" | "html" | "crm", readonly string[]> = {
  csharp: [...DOTNET_SKILLS, "dynamics-crm"],
  sql: [...DOTNET_SKILLS, "sql", "dynamics-crm"],
  javascript: JS_SKILLS,
  html: ["html", "web-accessibility", "seo", "web-performance", "web-security", "i18n", "dom-events", "web-components", "pwa", "dynamics-crm"],
  css: ["css", "responsive-design", "animations", "sass", "tailwind", "bootstrap", "web-accessibility", "web-performance", "i18n", "html", "dom-events", "dynamics-crm"],
  crm: ["dynamics-crm", "javascript", "http-rest"],
};

/** Courses whose quizzes and practices become interview tasks. */
export const INTERVIEW_COURSES = ["csharp", "advanced-csharp", "algorithms", "dotnet-interview", "design-patterns", "devops", "javascript", "html", "css", "dynamics-crm", "nestjs", "cybersecurity", "system-design"] as const;

const w = (slug: string, weight = 0.5): SkillRef => ({ slug, weight });

function rules(course: string, list: [module: string, complexity: Complexity, skills: SkillRef[], extra?: Partial<CourseTaskRule>][]) {
  return list.map(([module, complexity, skills, extra]) => ({ course, module, complexity, skills, ...extra }));
}

const CS = ["csharp"];
const JS = ["javascript"];
const H = ["html"];
const C = ["css"];
const D = ["dynamics-crm"];
const DCS = ["dynamics-crm", w("csharp")];
const DJS = ["dynamics-crm", w("javascript")];

export const courseTaskRules: CourseTaskRule[] = [
  // ── C# (from scratch) ────────────────────────────────────────────────────
  ...rules("csharp", [
    ["first-steps", 1, CS],
    ["errors", 1, CS],
    ["branching", 1, CS],
    ["loops", 1, CS],
    ["arrays", 1, CS],
    ["collections-strings-files", 2, CS],
    ["testing", 2, CS],
    ["complexity", 2, CS, { quizSkills: ["csharp", w("big-o")] }],
    ["recursion", 2, CS],
    ["searching-sorting", 2, CS],
    ["oop-basics", 2, CS],
    ["inheritance", 2, CS],
    ["encapsulation", 2, CS],
    ["abstraction", 2, CS],
    ["polymorphism", 2, CS],
    ["structs", 2, CS],
    ["stacks-queues-generics", 2, CS],
    ["yield-return", 3, CS],
    ["lists-and-dictionaries", 2, CS],
    ["delegates", 3, CS],
    ["linq", 2, ["linq", w("csharp")]],
    ["generics-advanced", 3, CS],
    ["events", 3, CS],
    ["exceptions-advanced", 3, CS],
    ["dotnet-platform", 3, ["dotnet"]],
    ["memory-gc", 3, ["dotnet"]],
    ["multithreading", 3, ["dotnet-async"]],
    ["async-tasks", 3, ["dotnet-async"]],
    ["concurrency", 4, ["dotnet-async"]],
    ["modern-csharp", 3, CS],
    ["di-aspnet", 3, ["aspnet-core", w("csharp")]],
    ["testing-advanced", 3, CS],
  ]),

  // ── Advanced C# ──────────────────────────────────────────────────────────
  ...rules("advanced-csharp", [
    ["platform", 3, ["dotnet"]],
    ["language-basics", 3, CS],
    ["creating-types", 3, CS],
    ["interfaces-generics", 3, CS],
    ["delegates-events", 3, CS],
    ["exceptions-iterators", 3, CS],
    ["nullability-tuples", 3, CS],
    ["records-patterns", 3, CS],
    ["language-extras", 4, CS],
    ["text-dates", 3, CS],
    ["equality-order", 3, CS],
    ["collections", 3, CS],
    ["linq-queries", 3, ["linq"]],
    ["linq-operators", 4, ["linq"]],
    ["xml-json", 3, CS],
    ["disposal-gc", 4, ["dotnet"]],
    ["diagnostics", 4, ["dotnet"]],
    ["threading-tasks", 4, ["dotnet-async"]],
    ["async-await", 4, ["dotnet-async"]],
    ["streams-io", 3, CS],
    ["networking", 4, CS],
    ["assemblies", 4, ["dotnet"]],
    ["reflection", 4, ["dotnet", w("csharp")]],
    ["cryptography", 4, CS],
    ["advanced-threading", 5, ["dotnet-async"]],
    ["parallel", 4, ["dotnet-async"]],
    ["span-memory", 5, ["dotnet", w("csharp")]],
    ["interop", 5, ["dotnet"]],
    ["regex", 3, CS],
  ]),

  // ── .NET interview preparation (junior → c2, middle → c3, senior → c4) ───
  ...rules("dotnet-interview", [
    ["junior-general", 2, CS],
    ["junior-platform", 2, ["dotnet", "csharp"]],
    ["junior-types", 2, CS],
    ["junior-classes", 2, CS],
    [
      "junior-async-db-tests",
      2,
      ["csharp", w("dotnet-async")],
      { slides: { "employees-projects": { skills: ["sql"] }, "course-enrollments": { skills: ["sql"] } } },
    ],
    ["junior-practical", 2, CS],
    ["middle-general", 3, CS, { quizSkills: ["system-design", w("csharp")] }],
    [
      "middle-platform",
      3,
      ["aspnet-core", "dotnet"],
      { slides: { "response-cache": { skills: ["aspnet-core", w("csharp")] }, "dispose-pattern": { skills: ["dotnet", w("csharp")] } } },
    ],
    ["middle-collections", 3, CS],
    [
      "middle-db-parallelism",
      3,
      ["dotnet-async", w("csharp")],
      { slides: { "doctors-patients": { skills: ["sql"] }, "normalize-orders": { skills: ["sql"] } } },
    ],
    ["middle-practical", 3, CS, { slides: { "thread-safe-singleton": { skills: ["dotnet-async", w("csharp")] } } }],
    ["senior-engineering", 4, CS],
    [
      "senior-runtime",
      4,
      ["dotnet"],
      { slides: { "expression-filter-builder": { skills: ["linq", w("csharp")] }, "own-stack": { skills: CS } } },
    ],
    ["senior-databases", 4, ["sql"], { slides: { "distributed-lock": { skills: CS } } }],
    ["senior-microservices-azure", 4, CS, { quizSkills: ["microservices", w("system-design")] }],
    [
      "senior-practical",
      4,
      CS,
      { slides: { "custom-linq": { skills: ["linq", w("csharp")], complexity: 5 }, "linq-filter": { skills: ["linq"] } } },
    ],
    [
      "extra-questions",
      3,
      ["csharp", w("dotnet")],
      {
        slides: {
          "extra-systems-quiz": { skills: ["networking", w("linux"), w("graphql"), w("sql")] },
          "extra-process-quiz": { skills: ["unit-testing", w("git")] },
          "extra-infra-tasks-quiz": { skills: ["kubernetes", w("terraform"), w("monitoring"), w("algorithms")] },
        },
      },
    ],
    ["mock-interviews", 3, CS, { quizSkills: ["csharp", w("dotnet")] }],
  ]),

  // ── Design patterns (C# examples) ────────────────────────────────────────
  ...rules("design-patterns", [
    ["intro", 2, CS, { quizSkills: ["design-patterns", w("csharp")] }],
    ["creational", 2, CS, { quizSkills: ["design-patterns", w("csharp")] }],
    ["structural", 3, CS, { quizSkills: ["design-patterns", w("csharp")] }],
    ["behavioral", 3, CS, { quizSkills: ["design-patterns", w("csharp")] }],
    ["behavioral-more", 3, CS, { quizSkills: ["design-patterns", w("csharp")] }],
    ["in-practice", 3, CS, { quizSkills: ["design-patterns", w("csharp")] }],
    ["dynamics", 3, CS, { quizSkills: ["dynamics-crm", w("design-patterns")] }],
  ]),

  // ── Algorithms and data structures (C# practices; quizzes carry the CS-fundamentals skill) ─
  ...rules("algorithms", [
    ["complexity", 2, CS, { quizSkills: ["big-o", w("algorithms")] }],
    ["arrays-strings", 2, CS, { quizSkills: ["algorithms", w("data-structures")] }],
    ["hashing", 2, CS, { quizSkills: ["data-structures", w("algorithms")] }],
    ["linked-lists", 2, CS, { quizSkills: ["data-structures"] }],
    ["stacks-queues", 2, CS, { quizSkills: ["data-structures"] }],
    ["recursion", 3, CS, { quizSkills: ["recursion"] }],
    ["backtracking", 3, CS, { quizSkills: ["recursion", w("algorithms")] }],
    ["sorting", 3, CS, { quizSkills: ["sorting-algorithms"] }],
    ["binary-search", 3, CS, { quizSkills: ["searching-algorithms"] }],
    ["trees", 3, CS, { quizSkills: ["data-structures", w("recursion")] }],
    ["bst", 3, CS, { quizSkills: ["data-structures", w("searching-algorithms")] }],
    ["heaps", 3, CS, { quizSkills: ["data-structures", w("algorithms")] }],
    ["graphs", 3, CS, { quizSkills: ["graphs"] }],
    ["weighted-graphs", 4, CS, { quizSkills: ["graphs"] }],
    ["advanced-structures", 4, CS, { quizSkills: ["data-structures"] }],
    ["greedy", 3, CS, { quizSkills: ["algorithms"] }],
    ["dp-basics", 3, CS, { quizSkills: ["dynamic-programming"] }],
    ["dp-advanced", 4, CS, { quizSkills: ["dynamic-programming"] }],
    ["string-algorithms", 4, CS, { quizSkills: ["algorithms", w("searching-algorithms")] }],
    ["bits-math", 3, CS, { quizSkills: ["algorithms"] }],
    ["interview", 3, CS, { quizSkills: ["algorithms", w("data-structures")] }],
  ]),

  // ── DevOps (quizzes and SQL practices; config practices stay in the course) ─
  ...rules("devops", [
    ["foundations", 2, ["ci-cd"], { slides: { "dora-sql": { skills: ["sql"], complexity: 3 } } }],
    ["linux-shell-networking", 2, ["linux"]],
    ["network-security", 3, ["networking", w("linux")], { slides: { "access-log-sql": { skills: ["sql"], complexity: 4 } } }],
    ["docker-basics", 2, ["docker"]],
    ["dockerfiles", 3, ["docker"]],
    ["compose-registries", 2, ["docker"]],
    ["kubernetes-basics", 2, ["kubernetes"]],
    ["kubernetes-hands-on", 2, ["kubernetes"], { quizSkills: ["kubernetes", w("networking"), w("linux")] }],
    ["kubernetes-apps", 3, ["kubernetes"]],
    ["kubernetes-platform", 4, ["kubernetes", w("helm"), w("argo-cd")], { slides: { "gitops-rollback": "skip" } }],
    ["kubernetes-advanced", 4, ["kubernetes"]],
    ["ci-cd", 3, ["ci-cd"], { slides: { "hotfix-release": "skip", "expand-contract-sql": { skills: ["sql"], complexity: 4 } } }],
    ["github-actions", 3, ["github-actions", w("ci-cd")]],
    ["gitlab-azure-jenkins", 3, ["ci-cd", w("gitlab-ci"), w("jenkins"), w("azure")]],
    ["testing-performance", 3, ["ci-cd", w("unit-testing")], { slides: { "load-results-sql": { skills: ["sql"] } } }],
    ["releases-platforms", 3, ["ci-cd"]],
    ["infrastructure-as-code", 3, ["terraform", w("ansible")]],
    ["cloud", 3, ["aws", w("azure"), w("nginx")]],
    ["aws-in-practice", 3, ["aws"]],
    ["azure-powershell", 3, ["azure"]],
    ["dynamics-devops", 3, ["dynamics-crm", w("ci-cd")]],
    ["data-services", 3, ["system-design", w("sql")], { slides: { "db-roles-sql": { skills: ["sql"] }, "queue-lag-sql": { skills: ["sql"], complexity: 4 } } }],
    ["observability", 3, ["monitoring", w("logging")], { slides: { "error-budget-sql": { skills: ["sql"] } } }],
    ["observability-lab", 3, ["monitoring", w("logging")]],
    ["devsecops", 3, ["ci-cd", w("web-security")]],
    ["sre", 3, ["monitoring"], { slides: { "incident-sql": { skills: ["sql"], complexity: 4 } } }],
    ["devops-system-design", 4, ["system-design"]],
    ["mock-interviews", 3, ["ci-cd", w("docker"), w("kubernetes")], { slides: { "mock-junior": { complexity: 1 }, "mock-senior": { skills: ["system-design", w("kubernetes"), w("monitoring")], complexity: 4 } } }],
    ["devops-interview", 3, ["ci-cd", w("docker"), w("kubernetes")]],
  ]),

  // ── JavaScript (practices run in the browser; quizzes may carry shared skills) ─
  ...rules("javascript", [
    ["getting-started", 1, JS],
    ["types-operators", 1, ["type-coercion", w("javascript")]],
    ["control-flow", 1, JS],
    ["functions", 1, ["javascript", w("closures-scope")]],
    ["strings", 2, ["arrays-strings", w("unicode-strings")]],
    ["arrays", 1, ["arrays-strings"]],
    ["objects", 2, ["immutability-copying", w("javascript")]],
    ["type-coercion", 3, ["type-coercion", w("javascript")]],
    ["collections-json-dates", 2, ["js-collections", w("json-serialization"), w("dates-time")]],
    ["i18n-intl", 2, ["javascript", w("unicode-strings")], { quizSkills: ["i18n", w("javascript")] }],
    ["practice-gym-one", 2, ["javascript", w("arrays-strings")]],
    ["scope-closures", 2, ["closures-scope"]],
    ["this-binding", 3, ["this-prototypes"]],
    ["prototypes", 3, ["this-prototypes"]],
    ["classes", 2, ["js-classes"]],
    ["errors", 2, ["error-handling"]],
    ["bug-hunt", 2, ["javascript", w("error-handling")]],
    ["event-loop", 3, ["event-loop"]],
    ["promises", 3, ["async-javascript", w("promise-internals")]],
    ["async-await", 3, ["async-javascript", w("async-cancellation")]],
    ["promises-in-depth", 3, ["async-javascript", w("promise-internals")], { quizSkills: ["async-javascript", w("promise-internals"), w("event-loop")] }],
    ["iterators-generators", 3, ["iterators-generators"]],
    ["async-gym", 4, ["async-javascript", w("async-cancellation")]],
    ["es-modules", 3, ["es-modules"]],
    ["functional-js", 3, ["javascript", w("closures-scope")], { quizSkills: ["functional-programming", w("javascript")] }],
    ["metaprogramming", 4, ["js-metaprogramming"]],
    ["regular-expressions", 3, ["regex"]],
    ["text-gym", 3, ["arrays-strings", w("regex"), w("unicode-strings")]],
    ["memory-performance", 3, ["js-engine-performance"], { quizSkills: ["js-engine-performance", w("web-performance")] }],
    ["binary-data", 3, ["javascript", w("unicode-strings")]],
    ["dom", 2, ["dom-events"]],
    ["browser-events", 2, ["dom-events"]],
    ["accessibility", 3, ["dom-events"], { quizSkills: ["web-accessibility", w("dom-events")] }],
    ["network-storage", 3, ["browser-apis", w("async-javascript")], { quizSkills: ["browser-apis", w("http-rest")] }],
    ["web-apps", 3, ["browser-apis"], { quizSkills: ["browser-apis", w("web-components")] }],
    ["graphics", 3, JS, { quizSkills: ["canvas-webgl", w("javascript")] }],
    ["security-testing", 3, ["javascript", w("immutability-copying")], { quizSkills: ["web-security", w("unit-testing")] }],
    ["nodejs", 3, ["nodejs"]],
    ["typescript-bridge", 3, ["typescript", w("javascript")]],
    ["clean-code", 2, JS, { quizSkills: ["clean-code", w("javascript")] }],
    ["testing-gym", 3, JS, { quizSkills: ["unit-testing", w("javascript")] }],
    ["auth-security", 4, ["javascript", w("json-serialization")], { quizSkills: ["auth", w("jwt"), w("web-security")] }],
    ["modern-javascript", 2, ["modern-js-syntax"]],
    ["js-patterns", 3, ["javascript", w("module-pattern")], { quizSkills: ["design-patterns", w("javascript")] }],
    ["state-streams", 4, ["event-emitters", w("javascript")]],
    ["frontend-architecture", 4, ["javascript", w("module-pattern")], { quizSkills: ["system-design", w("javascript")] }],
    ["js-algorithms", 3, ["arrays-strings", w("javascript")], { quizSkills: ["algorithms", w("data-structures")] }],
    ["practice-gym-two", 4, ["javascript", w("arrays-strings")]],
    ["deep-dive", 4, ["promise-internals", w("type-coercion")], { quizSkills: ["type-coercion", w("js-engine-performance"), w("promise-internals")] }],
    ["dynamics-form-scripts", 3, ["dynamics-crm", w("javascript"), w("async-javascript")]],
    [
      "js-interview",
      3,
      JS,
      { slides: { "mock-junior": { complexity: 1 }, "mock-middle": { complexity: 3 }, "mock-senior": { complexity: 4 } } },
    ],
    [
      "tricky-output",
      3,
      JS,
      {
        slides: {
          "output-types": { skills: ["type-coercion", w("javascript")] },
          "output-scope": { skills: ["closures-scope", w("javascript")] },
          "output-objects": { skills: ["this-prototypes", w("javascript")] },
          "output-async": { skills: ["event-loop", w("async-javascript")], complexity: 4 },
        },
      },
    ],
    ["cheat-sheets", 2, JS, { skip: true }],
    [
      "mock-interviews-two",
      3,
      JS,
      { slides: { "mock-junior-two": { complexity: 1 }, "mock-middle-two": { complexity: 3 }, "mock-senior-two": { complexity: 4 } } },
    ],
    ["final-projects", 4, JS, { slides: { "final-quiz": { complexity: 3 } } }],
  ]),

  // ── HTML (practices are checked in the browser by their checklist) ───────
  ...rules("html", [
    ["html-first-steps", 1, H],
    ["html-document", 1, H],
    ["html-text", 1, H],
    ["html-lists", 1, H],
    ["html-links", 1, H],
    ["html-images", 1, H, { slides: { "srcset-sizes": { slug: "html-srcset-sizes-practice" } } }],
    ["html-media", 2, H],
    ["html-tables", 2, H],
    ["html-semantics", 2, H],
    ["html-forms", 2, H],
    ["html-inputs", 2, H],
    ["html-choices", 2, H],
    ["html-validation", 2, H],
    ["html-accessibility", 2, ["html", w("web-accessibility")], { quizSkills: ["web-accessibility", w("html")] }],
    ["html-aria", 3, ["html", w("web-accessibility")], { quizSkills: ["web-accessibility", w("html")] }],
    ["html-interactive", 3, H],
    ["html-templates", 3, ["html", w("web-components")]],
    ["html-seo", 2, ["html", w("seo")], { quizSkills: ["seo", w("html")] }],
    ["html-performance", 3, ["html", w("web-performance")], { quizSkills: ["web-performance", w("html")] }],
    ["html-security", 3, ["html", w("web-security")], { quizSkills: ["web-security", w("html")] }],
    ["html-i18n", 2, ["html", w("i18n")], { quizSkills: ["i18n", w("html")] }],
    ["html-svg-math", 3, H],
    ["html-and-javascript", 3, ["html", w("dom-events")]],
    ["html-emails-markup", 3, H],
    ["html-for-dynamics", 3, ["html", w("dynamics-crm")]],
    ["html-clean-code", 2, H],
    ["html-and-web", 2, H, { quizSkills: ["html", w("http-rest")] }],
    ["html-content-model", 3, H],
    ["html-forms-advanced", 3, H],
    ["html-modern", 3, H],
    ["html-frameworks", 3, H],
    ["html-web-app", 3, ["html", w("pwa")]],
    ["html-components-gym", 2, H],
    ["html-forms-gym", 2, H],
    ["html-tables-gym", 2, H],
    ["html-bug-hunt", 2, H],
    ["html-bug-hunt-two", 3, H],
    ["html-one-minute", 1, H],
    ["html-a11y-gym", 3, ["html", w("web-accessibility")], { quizSkills: ["web-accessibility", w("html")] }],
    ["html-dynamics-gym", 3, ["html", w("dynamics-crm")]],
    ["html-head-gym", 2, ["html", w("seo")]],
    ["html-svg-gym", 3, H],
    ["html-wireframes", 2, H],
    ["html-pages-gym", 3, H],
    ["html-bug-hunt-three", 3, H],
    ["html-from-brief", 3, H],
    ["html-marathon", 2, H],
    [
      "html-marathon-two",
      3,
      H,
      {
        slides: {
          "marathon-a11y-two": { skills: ["web-accessibility", w("html")] },
          "marathon-speed-security": { skills: ["web-performance", w("web-security"), w("html")] },
        },
      },
    ],
    ["html-interview", 3, H],
    ["html-cheat-sheets", 2, H, { skip: true }],
    ["html-final", 4, H, { slides: { "html-final-quiz": { complexity: 3 } } }],
  ]),

  // ── CSS (practices are checked in the browser by their checklist) ────────
  ...rules("css", [
    ["first-steps", 1, C],
    ["selectors", 1, C],
    ["cascade", 2, C],
    ["values-units", 1, C],
    ["box-model", 1, C],
    ["typography", 1, C],
    ["backgrounds-borders", 1, C],
    ["display-flow", 2, C],
    ["flexbox", 2, C],
    ["grid", 2, C],
    ["positioning", 2, C],
    ["responsive", 2, ["css", w("responsive-design")], { quizSkills: ["responsive-design", w("css")] }],
    ["states-forms", 2, C],
    ["transforms-transitions", 2, ["css", w("animations")]],
    ["animations", 3, ["css", w("animations")], { quizSkills: ["animations", w("css")] }],
    ["custom-properties", 3, C],
    ["modern-css", 3, C],
    ["visual-effects", 2, C],
    ["tables-a11y-print", 3, ["css", w("web-accessibility")]],
    ["css-architecture", 3, C],
    ["performance-debugging", 3, ["css", w("web-performance")], { quizSkills: ["web-performance", w("css")] }],
    ["html-for-css", 2, ["css", w("html")]],
    ["css-and-javascript", 3, ["css", w("dom-events")]],
    ["design-basics", 2, C],
    ["svg-css", 3, C],
    ["frameworks-css", 3, ["css", w("tailwind"), w("bootstrap")]],
    ["sass-tooling", 3, ["css", w("sass")], { quizSkills: ["sass", w("css")] }],
    ["html-emails", 3, C],
    ["color-deep", 3, C],
    ["typography-deep", 3, C],
    ["i18n-writing", 3, ["css", w("i18n")]],
    ["anchors-popovers", 4, C],
    ["scrolling", 3, C],
    ["a11y-deep", 3, ["css", w("web-accessibility")], { quizSkills: ["web-accessibility", w("css")] }],
    ["grid-deep", 4, C],
    ["css-for-dynamics", 3, ["css", w("dynamics-crm")]],
    ["components-gym", 3, C],
    ["layout-gym", 3, ["css", w("responsive-design")]],
    ["css-bug-hunt", 2, C],
    ["selectors-gym", 2, C],
    ["interface-gym", 3, C],
    ["css-art", 3, C],
    ["dynamics-gym", 3, ["css", w("dynamics-crm")]],
    ["css-bug-hunt-two", 3, C],
    ["css-marathon", 3, C],
    ["clone-gym", 3, C],
    ["css-battles", 4, C],
    ["css-marathon-two", 3, C],
    ["css-interview", 3, C, { slides: { "interview-quiz-1": { complexity: 1 }, "interview-quiz-2": { complexity: 3 }, "interview-quiz-3": { complexity: 4 } } }],
    ["css-cheat-sheets", 2, C, { skip: true }],
    ["css-final", 4, C, { slides: { "final-exam": { complexity: 3 } } }],
  ]),

  // NestJS: only the quizzes become interview tasks; its practices are TypeScript on the Nest simulator and stay in the course.
  ...rules("nestjs", [
    ["getting-started", 1, ["nestjs", w("nodejs")]],
    ["controllers", 2, ["nestjs", w("http-rest")]],
    ["providers", 2, ["nestjs", w("typescript")]],
    ["modules", 3, ["nestjs"]],
    ["pipes-validation", 2, ["nestjs", w("typescript")]],
    ["middleware-guards", 3, ["nestjs", w("auth")]],
    ["interceptors-filters", 3, ["nestjs", w("rxjs")]],
    ["lifecycle-config", 3, ["nestjs", w("nodejs")]],
    ["databases", 3, ["nestjs", w("typeorm"), w("prisma")]],
    ["testing", 3, ["nestjs", w("unit-testing")]],
    ["beyond-http", 4, ["nestjs", w("microservices")]],
    ["nestjs-interview", 4, ["nestjs", w("nodejs")]],
  ]),

  // ── Dynamics CRM (C# on Wandbox, SQL in the browser, and the CRM emulator with a checklist) ─
  ...rules("dynamics-crm", [
    ["crm-platform", 2, DCS],
    ["crm-first-steps", 1, DCS],
    ["crm-emulator-app", 1, D],
    ["crm-emulator-maker", 2, D],
    ["crm-solutions", 2, D],
    ["crm-csharp-basics", 2, ["csharp", w("dynamics-crm")], { quizSkills: DCS }],
    ["crm-sdk", 3, DCS],
    ["crm-fetch-drills", 2, ["dynamics-crm", w("sql")]],
    ["crm-emulator-fetch", 2, D],
    ["crm-emulator-gym-fetch", 3, D],
    ["crm-emulator-translate", 3, ["dynamics-crm", w("http-rest")]],
    ["crm-plugins", 3, DCS],
    ["crm-first-plugins", 3, DCS],
    ["crm-workflows", 3, DCS],
    ["crm-execute", 3, DCS],
    ["crm-plugin-quality", 4, DCS],
    ["crm-emulator-plugins", 3, DJS],
    ["crm-emulator-gym-plugins", 4, DJS],
    ["crm-emulator-async", 4, DJS],
    ["crm-extensibility", 3, DCS],
    ["crm-power-automate", 3, DCS],
    ["crm-data-migration", 3, DCS],
    ["crm-js-basics", 2, DJS],
    ["crm-client", 3, DJS],
    ["crm-client-advanced", 3, DJS],
    ["crm-client-best-practices", 3, DJS],
    ["crm-emulator-client", 3, DJS],
    ["crm-emulator-gym-client", 3, DJS],
    ["crm-web-resources", 3, ["dynamics-crm", w("javascript"), w("html")]],
    ["crm-web-api", 3, D, { quizSkills: ["dynamics-crm", w("http-rest")] }],
    ["crm-emulator-web-api", 3, ["dynamics-crm", w("http-rest")]],
    ["crm-emulator-gym-data", 3, ["dynamics-crm", w("http-rest")]],
    ["crm-emulator-data-quality", 3, D],
    ["crm-sample-app", 3, D, { skip: true }],
    ["crm-security", 3, DCS],
    ["crm-emulator-security", 3, D],
    ["crm-diagnostics", 3, DCS],
    ["crm-emulator-errors", 3, D],
    ["crm-emulator-tickets", 4, DJS],
    ["crm-emulator-repro", 3, D],
    ["crm-emulator-katas", 3, D],
    ["crm-emulator-sales-project", 4, D],
    ["crm-emulator-service-project", 4, D],
    ["crm-emulator-events-project", 4, D],
    ["crm-emulator-final", 4, D],
    ["crm-interview", 3, D],
    ["crm-emulator-interview", 3, D, { slides: { "live-junior-quiz": { complexity: 2 }, "live-senior-quiz": { complexity: 4 } } }],
    [
      "crm-emulator-code-reading",
      3,
      D,
      { slides: { "read-plugins": { skills: DCS }, "read-scripts": { skills: DJS } } },
    ],
  ]),

  // Cybersecurity for Dynamics 365: quizzes carry the security skills; practices are JavaScript tools, so they carry
  // only skills a JavaScript practice may have (dynamics-crm first, javascript second).
  // ── System Design ────────────────────────────────────────────────────────
  // Quizzes are language-neutral design questions; the practices are JavaScript programs.
  ...rules("system-design", [
    ["sd-foundations", 2, JS, { quizSkills: ["system-design"] }],
    ["sd-networking-apis", 2, JS, { quizSkills: ["system-design", w("http-rest"), w("rest-api-design")] }],
    ["sd-scaling", 3, JS, { quizSkills: ["system-design"] }],
    ["sd-caching", 3, JS, { quizSkills: ["system-design", w("redis"), w("cdn")] }],
    ["sd-databases", 3, JS, { quizSkills: ["system-design", w("sql"), w("nosql")] }],
    ["sd-replication-sharding", 3, JS, { quizSkills: ["system-design", w("nosql")] }],
    ["sd-distributed", 4, JS, { quizSkills: ["system-design"] }],
    ["sd-messaging", 3, JS, { quizSkills: ["message-queues", w("kafka"), w("system-design")] }],
    ["sd-architecture", 3, JS, { quizSkills: ["microservices", w("system-design")] }],
    ["sd-resilience", 3, JS, { quizSkills: ["system-design", w("microservices")] }],
    ["sd-operations", 3, JS, { quizSkills: ["monitoring", w("system-design"), w("web-security")] }],
    ["sd-building-blocks", 3, JS, { quizSkills: ["system-design", w("data-structures"), w("elasticsearch")] }],
    ["sd-cases-classic", 4, JS, { quizSkills: ["system-design"] }],
    ["sd-cases-data", 4, JS, { quizSkills: ["system-design"] }],
    ["sd-cases-transactions", 4, JS, { quizSkills: ["system-design"] }],
    ["sd-interview", 4, JS, { quizSkills: ["system-design"] }],
  ]),

  ...rules("cybersecurity", [
    ["sec-foundations", 2, DJS, { quizSkills: ["web-security", w("auth")] }],
    ["sec-owasp", 3, DJS, { quizSkills: ["web-security"] }],
    ["sec-web-attacks", 3, DJS, { quizSkills: ["web-security"] }],
    ["sec-browser-defenses", 3, DJS, { quizSkills: ["web-security"] }],
    ["sec-identity", 3, DJS, { quizSkills: ["oauth", w("auth"), w("jwt")] }],
    ["sec-crypto-secrets", 3, DJS, { quizSkills: ["cryptography", w("azure")] }],
    ["sec-dynamics-web", 3, DJS, { quizSkills: ["dynamics-crm", w("web-security")] }],
    ["sec-power-pages", 3, DJS, { quizSkills: ["dynamics-crm", w("auth")] }],
    ["sec-dataverse", 3, DJS, { quizSkills: ["dynamics-crm", w("auth")] }],
    ["sec-plugins-integrations", 4, DJS, { quizSkills: ["dynamics-crm", w("web-security")] }],
    ["sec-supply-chain", 3, DJS, { quizSkills: ["web-security", w("ci-cd")] }],
    ["sec-ai-agents", 3, DJS, { quizSkills: ["web-security", w("dynamics-crm")] }],
    ["sec-operations", 3, DJS, { quizSkills: ["web-security", w("monitoring")] }],
    ["sec-interview", 3, DJS, { quizSkills: ["dynamics-crm", w("web-security")] }],
  ]),
];
