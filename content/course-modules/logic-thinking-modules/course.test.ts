import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { checkLogic, LOGIC_KINDS, readLogicSpec, solveLogic } from "@/lib/logic";
import { courses } from "../../courses";
import { paths } from "../../paths";
import { logicModules } from "../logic-thinking";

const DIR = path.join(process.cwd(), "content", "course-modules", "logic-thinking");
const slides = logicModules.flatMap((m) => m.slides);
const practices = slides.flatMap((s) => (s.kind === "practice" && s.language === "logic" ? [s] : []));

describe("the course Logic and Thinking for Programmers", () => {
  it("is in the catalogue, which counts its slides correctly", () => {
    const course = courses.find((c) => c.slug === "logic-thinking")!;
    const count = (kind: string) => slides.filter((s) => s.kind === kind).length;
    expect(course.summary.en).toContain(`${logicModules.length} modules with ${count("lecture")} short lectures`);
    expect(course.summary.en).toContain(`${count("practice")} practices`);
    expect(course.summary.uk).toContain(`${logicModules.length} модулів із ${count("lecture")} короткими лекціями`);
  });

  it("comes right before Algorithms on every path", () => {
    for (const p of paths) {
      const steps = p.steps.map((s) => s.course);
      expect(steps.indexOf("logic-thinking"), p.slug).toBe(steps.indexOf("algorithms") - 1);
    }
  });

  it("has unique slugs, and lectures, practices and a quiz in every module", () => {
    const slugs = slides.map((s) => s.slug);
    expect(slugs.filter((s, i) => slugs.indexOf(s) !== i)).toEqual([]);
    for (const m of logicModules) expect([...new Set(m.slides.map((s) => s.kind))].sort(), m.slug).toEqual(["lecture", "practice", "quiz"]);
  });

  it("has a text for every lecture and practice, and no unused texts", () => {
    const wanted = slides.filter((s) => s.kind !== "quiz").map((s) => `${s.slug}.en.md`);
    expect(wanted.filter((f) => !existsSync(path.join(DIR, f)))).toEqual([]);
    expect(readdirSync(DIR).filter((f) => !wanted.includes(f))).toEqual([]);
    for (const f of wanted) expect(readFileSync(path.join(DIR, f), "utf8"), f).not.toMatch(/\bEXPECTED\b|^=== /m);
  });

  it("uses every playground", () => {
    const used = new Set(practices.flatMap((p) => readLogicSpec(JSON.parse(p.setup ?? "")).spec!.sections.map((s) => s.kind)));
    expect(LOGIC_KINDS.filter((k) => !used.has(k))).toEqual([]);
  });

  it.each(practices.map((p) => [p.slug, p] as const))("%s: the key passes and an empty answer doesn't", (_, p) => {
    const spec = readLogicSpec(JSON.parse(p.setup ?? "")).spec!;
    expect(checkLogic(spec, solveLogic(spec)).output).toBe(p.expectedOutput);
    expect(checkLogic(spec, {}).output).not.toContain("[x]");
  });
});
