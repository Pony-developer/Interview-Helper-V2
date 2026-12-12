import "server-only";

import type { SelectionContext } from "@/app/actions/interview";
import { skills as catalogue } from "@content/skills";
import { loadCourseModules } from "@/lib/content/course-loader";
import { deriveCourseTasks } from "@/lib/content/course-tasks";
import { loadContent } from "@/lib/content/loader";
import { countTests, type TaskPractice } from "@/lib/playground/frameworks";

/** Offline stand-in for the database, built from /content (development preview only). */
export async function localSelectionContext(): Promise<SelectionContext> {
  const { skills, tasks } = await loadContent();
  const withContent = new Set(tasks.flatMap((t) => t.skills.map((r) => (typeof r === "string" ? r : r.slug))));
  return {
    ok: true,
    skills: skills.map((s) => ({ id: s.slug, slug: s.slug, name: s.name, codeable: s.codeable, hasContent: withContent.has(s.slug) })),
    tasks: tasks.map((t) => ({
      id: t.slug,
      slug: t.slug,
      kind: t.kind,
      complexity: t.complexity,
      estSeconds: t.estSeconds,
      skills: t.skills.map((r) => (typeof r === "string" ? { skillId: r, weight: 1 } : { skillId: r.slug, weight: r.weight })),
    })),
    progress: [],
  };
}

/** What the development interview page needs to draw one task. */
type LocalTask = {
  slug: string;
  kind: "quiz" | "practice";
  title: { en: string; uk: string };
  prompt: { en: string; uk: string };
  complexity: number;
  estSeconds: number;
  skills: (string | { slug: string })[];
  lecture?: string;
  mode?: "single" | "multi";
  options?: { id: string; text: { en: string; uk: string } }[];
  code?: string;
  codeLanguage?: string;
};

/**
 * Tasks by slug: the authored ones in /content, then the ones copied from courses (content/course-tasks.ts),
 * so a course quiz question or practice can be tried as an interview step, e.g. ?tasks=javascript-fizzbuzz.
 */
export async function localTasks(slugs: string[], withSolution = false) {
  const { tasks, lectures, skills } = await loadContent();
  const skillName = new Map(skills.map((s) => [s.slug, s.name]));
  const authored = new Map(tasks.map((t) => [t.slug, t]));
  const copied = new Map(
    deriveCourseTasks(loadCourseModules().courses, new Set(catalogue.map((s) => s.slug))).tasks.map((t) => [t.slug, t]),
  );

  return slugs.flatMap((slug) => {
    const own = authored.get(slug);
    const course = own ? undefined : copied.get(slug);
    if (!own && !course) return [];

    let task: LocalTask;
    let practice: TaskPractice | null = null;
    if (own) {
      task = own;
      if (own.kind === "practice") {
        practice = {
          framework: own.framework,
          files: withSolution ? { ...own.files, ...own.solution } : own.files,
          visibleFiles: own.visibleFiles,
          activeFile: own.activeFile,
          tests: own.tests,
          testCount: countTests(own.tests),
          dependencies: own.dependencies,
        };
      }
    } else {
      const t = course!;
      task = { ...t, ...(t.kind === "quiz" ? { mode: t.quiz.mode, options: t.quiz.options } : {}) };
      if (t.kind === "practice") {
        const file = Object.keys(t.solution)[0];
        practice = { ...t.practice, starter: withSolution ? t.solution[file] : t.practice.starter };
      }
    }

    const firstSkill = typeof task.skills[0] === "string" ? task.skills[0] : task.skills[0].slug;
    const lecture = task.lecture ?? lectures.find((l) => l.skill === firstSkill)?.slug ?? null;
    return [
      {
        task,
        lecture,
        practice,
        skillNames: task.skills.map((r) => skillName.get(typeof r === "string" ? r : r.slug) ?? ""),
      },
    ];
  });
}
