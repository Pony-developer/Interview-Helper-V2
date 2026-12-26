/**
 * Checks shared by the courses whose examples and practices are Python (python, ai-math…). Starting an interpreter
 * takes over a second, so a course spreads its practices over several test files, which run at the same time.
 */
import { mkdirSync } from "node:fs";
import path from "node:path";
import { loadPyodide } from "pyodide";
import { describe, expect, it } from "vitest";
import { loadCourseModules } from "@/lib/content/course-loader";
import { loadPythonPackages, PYTHON_ENV, runPython } from "@/lib/runner/python";
import { runPythonInNode } from "@/lib/runner/python-node";

const trimLines = (s: string) => s.replace(/[ \t]+$/gm, "").trimEnd();

/** Python blocks of a text, each with the `text` block right after it, if there is one. */
const examples = (body: string) =>
  [...body.matchAll(/```python\n([\s\S]*?)```(?:\n\n```text\n([\s\S]*?)```)?/g)].map((m) => ({ code: m[1], output: m[2] as string | undefined }));

/** Every lecture example with an output must print exactly that, and every other Python block must parse. */
export function checkCourse(course: string) {
  const { courses, errors } = loadCourseModules(course);
  const modules = courses[0].modules;
  const slides = modules.flatMap((m) => m.slides);
  const lectures = slides.filter((s) => s.kind === "lecture");
  const practices = slides.flatMap((s) => (s.kind === "practice" ? [s] : []));

  describe(`the ${course} course`, () => {
    it("loads without errors, with a quiz and a practice in every module", () => {
      expect(errors).toEqual([]);
      for (const kind of ["quiz", "practice"]) expect(modules.filter((m) => !m.slides.some((s) => s.kind === kind)).map((m) => m.slug)).toEqual([]);
    });

    it("shows the same examples in both languages", () => {
      for (const s of lectures) expect(examples(s.body.uk), s.slug).toEqual(examples(s.body.en));
    });

    it("shows the expected output in the text of every practice", () => {
      for (const s of practices)
        for (const lang of ["en", "uk"] as const) {
          const blocks = [...s.body[lang].matchAll(/```text\n([\s\S]*?)```/g)];
          expect(trimLines(blocks.at(-1)?.[1] ?? ""), `${s.slug}.${lang}`).toBe(trimLines(s.expectedOutput));
        }
    });

    it("prints what the lectures say", { timeout: 120_000 }, async () => {
      // One interpreter for all the lectures: their examples are small and leave nothing behind that matters.
      const packageCacheDir = path.join(process.cwd(), "node_modules", ".cache", "pyodide");
      mkdirSync(packageCacheDir, { recursive: true });
      const py = await loadPyodide({ env: PYTHON_ENV, packageCacheDir });
      const wrong: string[] = [];
      // All the packages first: pandas looks for pyarrow only once, when it's imported.
      for (const s of lectures) for (const { code, output } of examples(s.body.en)) if (output !== undefined) await loadPythonPackages(py, code, { importNow: false });
      for (const s of lectures)
        for (const { code, output } of examples(s.body.en)) {
          if (output === undefined) {
            const parsed = await runPython(py, `compile(${JSON.stringify(code)}, "example", "exec")`);
            if (parsed.status !== "ok" || parsed.error) wrong.push(`${s.slug}: doesn't parse\n${code}\n${JSON.stringify(parsed)}`);
            continue;
          }
          const run = await runPython(py, code);
          const printed = run.status === "ok" ? trimLines(run.output + (run.error ? `!! ${run.error}` : "")) : JSON.stringify(run);
          if (printed !== trimLines(output)) wrong.push(`${s.slug}:\n${code}\n--- prints\n${printed}\n--- the lecture says\n${output}`);
        }
      expect(wrong.join("\n\n")).toBe("");
    });
  });
}

/** One part of the course's practices (counted from 1): each must pass with its solution and fail with its starter. */
export function checkPractices(course: string, part: number, parts: number) {
  const slides = loadCourseModules(course).courses[0].modules.flatMap((m) => m.slides);
  const practices = slides.flatMap((s) => (s.kind === "practice" ? [s] : [])).filter((_, i) => i % parts === part - 1);

  describe(`${course} practices, part ${part} of ${parts}`, () => {
    it.each(practices.map((s) => [s.slug, s] as const))("%s: the solution passes, the starter doesn't", { timeout: 120_000 }, async (_slug, s) => {
      const solved = await runPythonInNode(s.solution);
      expect(solved).toMatchObject({ status: "ok", error: null });
      const printed = solved.status === "ok" ? trimLines(solved.output) : "";
      expect(printed).toBe(trimLines(s.expectedOutput));
      const starter = await runPythonInNode(s.starter);
      expect(starter.status).toBe("ok");
      if (starter.status === "ok" && !starter.error) expect(trimLines(starter.output)).not.toBe(printed);
    });
  });
}
