import { describe, expect, it } from "vitest";
import { ENGLISH_KINDS } from "@/lib/english/spec";
import { englishDemo } from "@/lib/english/demo";
import { englishIntermediateCourse, englishIntermediatePlan } from "./plan";
import { englishPractice } from "./shared";

const SLUG = /^[a-z0-9][a-z0-9-]*$/;

describe("the English course plan", () => {
  const slides = englishIntermediatePlan.flatMap((m) => m.slides);

  it("has unique, well-formed slugs", () => {
    const modules = englishIntermediatePlan.map((m) => m.slug);
    expect(new Set(modules).size).toBe(modules.length);
    const slugs = slides.map((s) => s.slug);
    expect(slugs.filter((s, i) => slugs.indexOf(s) !== i)).toEqual([]);
    expect([...modules, ...slugs, englishIntermediateCourse.slug].filter((s) => !SLUG.test(s))).toEqual([]);
  });

  it("is written in both languages", () => {
    for (const m of englishIntermediatePlan) {
      expect(m.title.en && m.title.uk && m.goal.en && m.goal.uk, m.slug).toBeTruthy();
      for (const s of m.slides) expect(s.title.en && s.title.uk, s.slug).toBeTruthy();
    }
  });

  it("plans only existing playgrounds, and uses each of them", () => {
    const used = new Set(slides.flatMap((s) => (s.kind === "practice" ? s.playgrounds : [])));
    expect([...used].filter((k) => !ENGLISH_KINDS.includes(k))).toEqual([]);
    expect(ENGLISH_KINDS.filter((k) => !used.has(k))).toEqual([]);
  });

  it("gives every unit theory, practice, speaking, writing and a quiz", () => {
    for (const m of englishIntermediatePlan.filter((x) => /^Unit /.test(x.title.en))) {
      const kinds = new Set(m.slides.map((s) => s.kind));
      expect([...kinds].sort(), m.slug).toEqual(["lecture", "practice", "quiz"]);
      const playgrounds = new Set(m.slides.flatMap((s) => (s.kind === "practice" ? s.playgrounds : [])));
      expect(playgrounds.has("dialogue") && playgrounds.has("writing") && playgrounds.has("key-word"), m.slug).toBe(true);
    }
  });

  it("has sixteen units, four revisions and eight progress tests", () => {
    expect(englishIntermediatePlan.filter((m) => /^Unit /.test(m.title.en))).toHaveLength(16);
    expect(englishIntermediatePlan.filter((m) => m.slug.startsWith("revision-"))).toHaveLength(4);
    expect(slides.filter((s) => s.slug.startsWith("progress-test-"))).toHaveLength(8);
  });
});

describe("englishPractice", () => {
  it("builds a practice slide whose expected output comes from the exercise", () => {
    const slide = englishPractice({ slug: "demo", title: { en: "Demo", uk: "Демо" }, exercise: englishDemo });
    expect(slide.kind === "practice" && slide.language).toBe("english");
    expect(slide.kind === "practice" && slide.expectedOutput.split("\n")).toHaveLength(41);
  });

  it("refuses a broken exercise", () => {
    expect(() => englishPractice({ slug: "bad", title: { en: "x", uk: "x" }, exercise: { sections: [] } })).toThrow(/english practice bad/);
  });
});

describe("the built course", () => {
  it("has every planned module, in the planned order", async () => {
    const { englishIntermediateModules } = await import("../english-intermediate");
    expect(englishIntermediateModules.map((m) => m.slug)).toEqual(englishIntermediatePlan.map((m) => m.slug));
    for (const m of englishIntermediateModules) {
      const plan = englishIntermediatePlan.find((p) => p.slug === m.slug)!;
      expect(new Set(m.slides.map((s) => s.slug)), m.slug).toEqual(new Set(plan.slides.map((s) => s.slug)));
    }
  });

  it("is in the catalogue and on the path", async () => {
    const { courses } = await import("../../courses");
    const { paths } = await import("../../paths");
    expect(courses.map((c) => c.slug)).toContain("english-intermediate");
    expect(paths.flatMap((p) => p.steps.map((s) => s.course))).toContain("english-intermediate");
  });
});
