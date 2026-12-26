import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/loader";
import { normalizeSkillNames } from "@/lib/skills/normalize";
import { CORE_SKILL_SLUGS, skills } from "@content/skills";
import { PRACTICE_SKILLS } from "@content/course-tasks";
import { loadCourseModules } from "@/lib/content/course-loader";
import { orderOptions } from "@/lib/content/option-order";
import { deriveCourseTasks } from "@/lib/content/course-tasks";
import { matchSkills } from "@/lib/skills/matcher";

describe("authored content", () => {
  it("passes validation (slugs, aliases, skills, translations, answers, tests)", async () => {
    const { errors, skills: loaded, tasks } = await loadContent();
    expect(errors).toEqual([]);
    expect(loaded.length).toBeGreaterThan(200);
    expect(tasks.length).toBeGreaterThan(0);
  });

  it("every core skill exists in the catalogue", () => {
    const slugs = new Set(skills.map((s) => s.slug));
    for (const slug of CORE_SKILL_SLUGS) expect(slugs.has(slug), slug).toBe(true);
  });
});

describe("quiz options", () => {
  type Question = { mode: string; options: { id: string }[]; correct: string[] };
  /** Share of single-choice questions (4 options or more) answered by each of the first four positions. */
  const shares = (questions: Question[]) => {
    const single = questions.filter((q) => q.mode === "single" && q.options.length >= 4);
    return [0, 1, 2, 3].map((i) => (single.length ? single.filter((q) => q.options[i].id === q.correct[0]).length / single.length : 0));
  };

  it("doesn't give the answer away by its position", async () => {
    const { tasks: authored } = await loadContent();
    for (const share of shares(authored.flatMap((t) => (t.kind === "quiz" ? [t] : [])))) expect(share).toBeLessThan(0.35);
    for (const { course, modules } of loadCourseModules().courses) {
      const questions = modules.flatMap((m) => m.slides).flatMap((s) => (s.kind === "quiz" ? s.questions : []));
      // Small courses vary more, so the limit is loose.
      for (const share of shares(questions)) expect(share, course).toBeLessThan(0.5);
    }
  }, 30_000); // the first call loads all the content

  it("keeps the order stable, loses nothing and leaves options about the others at the end", () => {
    const options = ["All of them", "One", "Two", "Three"].map((en, i) => ({ id: "abcd"[i], text: { en } }));
    const ordered = orderOptions(options, "course/quiz/question");
    expect(orderOptions(options, "course/quiz/question")).toEqual(ordered);
    expect(ordered.map((o) => o.id).sort()).toEqual(["a", "b", "c", "d"]);
    expect(ordered.at(-1)?.id).toBe("a");
  });

  it("doesn't give the answer away by its length", () => {
    // These courses were rewritten: the reasons moved from the right option to the question's note.
    for (const course of ["frontend-interview", "advanced-csharp", "algorithms", "design-patterns", "nestjs", "dotnet-interview", "dynamics-crm", "databases", "system-design", "cybersecurity", "devops", "git", "typescript", "csharp", "css", "html", "logic-thinking", "javascript", "python", "ai-math", "python-data-analysis", "machine-learning", "deep-learning", "llm-engineering", "rag", "ai-agents", "ai-production", "ai-engineer-interview"]) {
      const slides = loadCourseModules(course).courses[0].modules.flatMap((m) => m.slides);
      const questions = slides.flatMap((s) => (s.kind === "quiz" ? s.questions : [])).filter((q) => q.mode === "single");
      for (const lang of ["en", "uk"] as const) {
        const longest = questions.filter((q) => {
          const length = (o: (typeof q.options)[number]) => o.text[lang].length;
          const right = q.options.find((o) => o.id === q.correct[0])!;
          return q.options.every((o) => o === right || length(o) < length(right));
        });
        expect(longest.length / questions.length, `${course} (${lang})`).toBeLessThan(0.55);
      }
    }
  });

  it("explains answers without naming an option by its letter or place", async () => {
    const { tasks: authored } = await loadContent();
    const byPlace =
      /\b(option [A-D]|(first|second|third|fourth|last) options?|option (one|two|three|four))\b|варіант[а-яіїє]* [A-DАБВГ](?![\wа-яіїє])|(перш|друг|трет|четверт|останн)[а-яіїє]* варіант/i;
    for (const t of authored)
      if (t.kind === "quiz") for (const text of [t.explanation.en, t.explanation.uk]) expect(byPlace.exec(text)?.[0], t.slug).toBeUndefined();
  });
});

describe("interview tasks from courses", () => {
  const { courses } = loadCourseModules();
  const { tasks, errors } = deriveCourseTasks(courses, new Set(skills.map((s) => s.slug)));
  const slugsOf = (refs: (string | { slug: string })[]) => refs.map((r) => (typeof r === "string" ? r : r.slug));

  it("maps every module of the listed courses without errors", () => {
    expect(errors).toEqual([]);
    expect(tasks.length).toBeGreaterThan(500);
  });

  it("tags every practice only with skills of its own language (PRACTICE_SKILLS)", () => {
    for (const t of tasks) {
      if (t.kind !== "practice") continue;
      const allowed = new Set(PRACTICE_SKILLS[t.practice.language]);
      for (const s of slugsOf(t.skills)) expect(allowed.has(s), `${t.slug}: ${s}`).toBe(true);
    }
  });

  it("copies the JavaScript course: its quizzes and runnable practices, saved as main.js", () => {
    const fromJs = tasks.filter((t) => t.course === "javascript");
    const practices = fromJs.filter((t) => t.kind === "practice");
    expect(fromJs.filter((t) => t.kind === "quiz").length).toBeGreaterThan(300);
    expect(practices.length).toBeGreaterThan(100);
    for (const t of practices) {
      expect(t.practice.language, t.slug).toBe("javascript");
      expect(Object.keys(t.solution), t.slug).toEqual(["main.js"]);
      expect(t.expectedOutput.trim(), t.slug).not.toBe("");
    }
  });

  it("copies the HTML, CSS and Dynamics CRM courses with their checklists", () => {
    for (const [course, language] of [["html", "html"], ["css", "css"], ["dynamics-crm", "crm"]] as const) {
      const practices = tasks.flatMap((t) => (t.course === course && t.kind === "practice" && t.practice.language === language ? [t] : []));
      expect(practices.length, course).toBeGreaterThan(100);
      expect(tasks.filter((t) => t.course === course && t.kind === "quiz").length, course).toBeGreaterThan(200);
      for (const t of practices) {
        expect(t.practice.setup, t.slug).toBeTruthy();
        expect(t.expectedOutput, t.slug).toMatch(/^\[x\] /);
      }
    }
    const fetch = tasks.find((t) => t.slug.startsWith("dynamics-crm-") && t.kind === "practice" && t.practice.language === "crm" && t.practice.setup?.includes('"fetch"'));
    expect(Object.keys(fetch?.kind === "practice" ? fetch.solution : {})).toEqual(["query.xml"]);
  });

  it("gives every core skill some exercises", async () => {
    const { tasks: authored } = await loadContent();
    const covered = new Set([...authored, ...tasks].flatMap((t) => slugsOf(t.skills)));
    for (const slug of CORE_SKILL_SLUGS) expect(covered.has(slug), slug).toBe(true);
  });

  it("finds the .NET skills in a job post", () => {
    const found = matchSkills(
      "Senior .NET developer. Requirements: C#, ASP.NET Core Web API, Entity Framework Core, LINQ, SQL Server, Task Parallel Library.",
      skills,
    ).map((m) => m.slug);
    for (const slug of ["csharp", "dotnet", "aspnet-core", "linq", "dotnet-async", "entity-framework", "mssql"])
      expect(found, slug).toContain(slug);
  });
});

describe("normalizeSkillNames", () => {
  it("maps model output onto catalogue slugs", () => {
    const out = normalizeSkillNames(
      ["React.js", "Typescript", "REST API", "Data structures", "RxJS", "Unit testing", "Angular 17", "Totally unknown thing"],
      skills,
    );
    expect(out.map((o) => o.slug)).toEqual([
      "react",
      "typescript",
      "http-rest",
      "data-structures",
      "rxjs",
      "unit-testing",
      "angular",
      null,
    ]);
  });
});
