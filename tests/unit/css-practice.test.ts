/**
 * The CSS course and the checklists of its practices. What a checklist says about a page can only be judged
 * by a real browser; that is done for every solution and starter by
 *   npx tsx scripts/verify-css-practice.ts
 */
import { describe, expect, it } from "vitest";
import { courseModules } from "@content/course-modules";
import { courses } from "@content/courses";
import { paths } from "@content/paths";
import { cssPage, parseCssSpec, passingCssOutput, runCssChecks } from "@/lib/css-check";

const practices = Object.entries(courseModules).flatMap(([course, modules]) =>
  modules.flatMap((m) =>
    m.slides.flatMap((s) => (s.kind === "practice" && s.language === "css" ? [{ name: `${course}/${s.slug}`, slide: s }] : [])),
  ),
);

describe("CSS course", () => {
  it("is in the catalogue and on the learning path, after JavaScript", () => {
    expect(courses.map((c) => c.slug)).toContain("css");
    const steps = paths[0].steps.map((s) => s.course);
    expect(steps.indexOf("css")).toBe(steps.indexOf("javascript") + 1);
  });

  it("has many practices", () => expect(practices.length).toBeGreaterThan(100));

  it.each(practices)("$name has a valid checklist", ({ slide }) => {
    const spec = parseCssSpec(slide.setup ?? "");
    expect(spec).not.toBeNull();
    const ids = spec!.checks.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(slide.expectedOutput).toBe(passingCssOutput(spec!.checks));
    expect(slide.starter.trim()).not.toBe(slide.solution.trim());
    expect(spec!.html).not.toMatch(/<script|<style/i);
  });
});

describe("runCssChecks", () => {
  const spec = { html: "<p>Hi</p>", checks: [{ id: "a", label: { en: "a", uk: "a" }, rules: ["p { color: red }"] }] };

  it("reports broken stylesheets instead of skipping them like a browser", async () => {
    expect(await runCssChecks(spec, "p { color: red")).toEqual({ ok: false, error: "braces" });
    expect(await runCssChecks(spec, "p { color: red }}")).toEqual({ ok: false, error: "braces" });
    expect(await runCssChecks(spec, "/* p { color: red }")).toEqual({ ok: false, error: "comment" });
  });

  it("rejects setups that aren't a checklist", () => {
    expect(parseCssSpec("")).toBeNull();
    expect(parseCssSpec('{"html":"","checks":[]}')).toBeNull();
    expect(parseCssSpec(JSON.stringify(spec))).toEqual(spec);
  });

  it("renders the page without scripts or network", () => {
    expect(cssPage("<p>Hi</p>")).toContain("default-src 'none'");
    expect(cssPage("<p>Hi</p>")).not.toContain("script-src");
  });
});
