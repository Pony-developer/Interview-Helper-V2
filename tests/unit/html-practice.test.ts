// @vitest-environment jsdom
/**
 * The HTML course and its checker (src/lib/html-check): every reference solution is valid markup that passes
 * its checklist, and no starter passes it already.
 */
import { describe, expect, it } from "vitest";
import { courseModules } from "@content/course-modules";
import { courses } from "@content/courses";
import { paths } from "@content/paths";
import { htmlPreview, parseHtmlSpec, passingHtmlOutput, runHtmlChecks } from "@/lib/html-check";
import { lintHtml } from "@/lib/html-check/lint";

const practices = Object.entries(courseModules).flatMap(([course, modules]) =>
  modules.flatMap((m) =>
    m.slides.flatMap((s) => (s.kind === "practice" && s.language === "html" ? [{ name: `${course}/${s.slug}`, slide: s }] : [])),
  ),
);

describe("HTML course", () => {
  it("is in the catalogue and on the learning path, before JavaScript and CSS", () => {
    expect(courses.map((c) => c.slug)).toContain("html");
    const steps = paths[0].steps.map((s) => s.course);
    expect(steps.indexOf("html")).toBe(steps.indexOf("javascript") - 1);
  });

  it("has many practices", () => expect(practices.length).toBeGreaterThan(100));

  it.each(practices)("$name can be solved and isn't solved already", ({ slide }) => {
    const spec = parseHtmlSpec(slide.setup ?? "");
    expect(spec).not.toBeNull();
    expect(slide.expectedOutput).toBe(passingHtmlOutput(spec!.checks));

    const solved = runHtmlChecks(spec!, slide.solution);
    expect(solved.ok ? solved.results.filter((r) => !r.ok).map((r) => spec!.checks.find((c) => c.id === r.id)) : solved.problem).toEqual([]);

    const started = runHtmlChecks(spec!, slide.starter);
    expect(started.ok && started.passed).toBe(false);
  });

  it.each(practices)("$name has no check that a blank page meets", ({ slide }) => {
    const spec = parseHtmlSpec(slide.setup ?? "")!;
    const blank = runHtmlChecks(spec, "");
    const starter = runHtmlChecks(spec, slide.starter);
    // A check like "no <center>" is fine when the starter fails it; otherwise it would tell the learner nothing.
    const free = blank.ok && starter.ok ? blank.results.filter((r, i) => r.ok && starter.results[i].ok).map((r) => r.label.en) : [];
    expect(free).toEqual([]);
  });
});

const check = (html: string, ...rules: string[]) => {
  const run = runHtmlChecks({ checks: [{ id: "a", label: { en: "a", uk: "a" }, rules }] }, html);
  return run.ok ? run.passed : run.problem.code;
};

describe("lintHtml", () => {
  it.each([
    ["<p>Hi", "unclosed"],
    ["<b><i>Hi</b></i>", "unclosed"],
    ["<p>Hi</p></div>", "unexpected"],
    ["<p><div></div></p>", "nesting"],
    ["<ul><div></div></ul>", "nesting"],
    ["<li>Hi</li>", "nesting"],
    ["<a href='/'><span><button>Hi</button></span></a>", "nesting"],
    ["<div/>", "selfClosing"],
    ["<p id=a></p><p id='a'></p>", "duplicateId"],
    ["<img src=a src=b>", "duplicateAttribute"],
    ["<!-- hi", "comment"],
    ['<a href="/>Hi</a>', "tag"],
  ])("finds the mistake in %s", (html, code) => expect(lintHtml(html)?.code).toBe(code));

  it.each([
    "<!DOCTYPE html>\n<html lang=en><head><title>a < b</title></head><body><p>1 < 2 &amp; 3</p></body></html>",
    '<img src="a.png" alt="a > b"><br/><input disabled>',
    '<svg viewBox="0 0 1 1"><path d="M0 0"/><title>T</title></svg>',
    "<script>if (a < b) document.write('</p>')</script>",
    "<!-- <p> --><template><tr><td>1</td></tr></template>",
  ])("accepts %s", (html) => expect(lintHtml(html)).toBeNull());

  it("says where the mistake is", () => expect(lintHtml("<p>\n<b>Hi\n</p>")).toEqual({ code: "unclosed", tag: "b", line: 2 }));
});

describe("rules", () => {
  it("counts, compares and orders elements", () => {
    const html = '<h1>Mars</h1><p>One</p><p class="b">Two</p><img src="a" alt="">';
    expect(check(html, "h1", "2 p", "1+ p", "! h2", "img => [alt]", "h1 >> p", "p ~ /^two$/i", "p !~ /three/")).toBe(true);
    for (const rule of ["h2", "3 p", "3+ p", "! p", "p => .b", "p >> h1", "p ~ /three/", "p !~ /two/i", "h2 !~ /x/"]) expect(check(html, rule), rule).toBe(false);
  });

  it("knows accessible names and references", () => {
    const html = '<label for="a">Name</label><input id="a" aria-describedby="h"><small id="h">Hint</small><label>Age <input></label><button aria-label="Close">×</button>';
    expect(check(html, "labels(input)", "refs(input[aria-describedby], aria-describedby)", "name(button) ~ /^close$/i", "refs(label[for], for)")).toBe(true);
    expect(check("<input>", "labels(input)")).toBe(false);
    expect(check('<a href="#x">x</a>', "refs(a, href)")).toBe(false);
  });

  it("measures tables", () => {
    const html = "<table><tr><th colspan=2>A</th></tr><tr><td rowspan=2>1</td><td>2</td></tr><tr><td>3</td></tr></table>";
    expect(check(html, "grid(table, 2x3)")).toBe(true);
    expect(check("<table><tr><td>1</td><td>2</td></tr><tr><td>1</td></tr></table>", "grid(table, 2x2)")).toBe(false);
  });

  it("submits and validates forms", () => {
    const html = '<form><input name=a value=1><input type=radio name=b value=x><input type=radio name=b value=y checked><input id=z pattern="\\d{5}" required><input id=m maxlength=3></form>';
    expect(check(html, "sends(form, a=1&b=y)", "accepts(#z, 01001)", "rejects(#z, 123)", "rejects(#z, )", "rejects(#m, four)")).toBe(true);
    expect(check(html, "sends(form, a=1)")).toBe(false);
  });

  it("reads JSON, the doctype, headings and the source", () => {
    expect(check('<script>{"a":{"b":1},"c":[{"d":"x"}]}</script>', "json(script, a.b=1)", "json(script, c.0.d=x)", "json(script, a=*)")).toBe(true);
    expect(check("<script>{oops}</script>", "json(script, a=*)")).toBe(false);
    expect(check("<!DOCTYPE html><h1>A</h1><h2>B</h2><h3>C</h3><h2>D</h2>", "doctype()", "headings()")).toBe(true);
    expect(check("<h1>A</h1><h3>B</h3>", "headings()")).toBe(false);
    expect(check("<p>a &lt; b</p><!-- <b> -->", "source /&lt;/", "source !/<b>/")).toBe(true);
  });
});

describe("htmlPreview", () => {
  it("removes scripts, redirects and network images", () => {
    const page = htmlPreview('<script>alert(1)</script><meta http-equiv="refresh" content="0"><img src="https://x.test/a.png" srcset="b.png 2x" alt="">');
    expect(page).not.toMatch(/alert|refresh|x\.test|srcset/);
    expect(page).toContain("default-src 'none'");
  });
});
