import { describe, expect, it } from "vitest";
import { ENGLISH_KINDS } from "@/lib/english/spec";
import { courses } from "../../courses";
import { paths } from "../../paths";
import { englishUpperModules } from "../english-upper-intermediate";
import { englishUpperCourse, englishUpperPlan } from "./plan";

const SLUG = /^[a-z0-9][a-z0-9-]*$/;

describe("the upper-intermediate English course", () => {
  const slides = englishUpperPlan.flatMap((m) => m.slides);

  it("has unique, well-formed slugs in both languages", () => {
    const slugs = slides.map((s) => s.slug);
    expect(slugs.filter((s, i) => slugs.indexOf(s) !== i)).toEqual([]);
    expect(slugs.filter((s) => !SLUG.test(s))).toEqual([]);
    for (const m of englishUpperPlan) for (const s of m.slides) expect(s.title.en && s.title.uk, s.slug).toBeTruthy();
  });

  it("plans only existing playgrounds", () => {
    const used = new Set(slides.flatMap((s) => (s.kind === "practice" ? s.playgrounds : [])));
    expect([...used].filter((k) => !ENGLISH_KINDS.includes(k))).toEqual([]);
  });

  it("has twelve units, four revisions and six progress tests, each unit with word formation and common mistakes", () => {
    const units = englishUpperPlan.filter((m) => /^Unit /.test(m.title.en));
    expect(units).toHaveLength(12);
    expect(englishUpperPlan.filter((m) => m.slug.startsWith("revision-"))).toHaveLength(4);
    expect(slides.filter((s) => s.slug.startsWith("progress-test-"))).toHaveLength(6);
    for (const u of units) {
      const slugs = u.slides.map((s) => s.slug);
      expect(slugs.some((s) => s.endsWith("-word-formation")) && slugs.some((s) => s.endsWith("-common-mistakes")), u.slug).toBe(true);
    }
  });

  it("is built exactly as planned", () => {
    expect(englishUpperModules.map((m) => m.slug)).toEqual(englishUpperPlan.map((m) => m.slug));
    for (const m of englishUpperModules) {
      const plan = englishUpperPlan.find((p) => p.slug === m.slug)!;
      expect(new Set(m.slides.map((s) => s.slug)), m.slug).toEqual(new Set(plan.slides.map((s) => s.slug)));
    }
  });

  it("is in the catalogue and on the path, after the intermediate course", () => {
    expect(courses.map((c) => c.slug)).toContain(englishUpperCourse.slug);
    const steps = paths.flatMap((p) => p.steps.map((s) => s.course));
    expect(steps.indexOf("english-upper-intermediate")).toBe(steps.indexOf("english-intermediate") + 1);
  });
});
