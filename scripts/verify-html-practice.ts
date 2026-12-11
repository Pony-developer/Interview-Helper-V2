/**
 * Checks every HTML practice of the courses in a real browser (Playwright's Chromium), with the checker learners
 * use: the reference solution must pass, and the starter must not. tests/unit/html-practice.test.ts does the same
 * in jsdom; run this after changing the checker, because browsers differ in details (forms, validation, parsing).
 *
 *   npx tsx scripts/verify-html-practice.ts [slide-slug]
 * Everything runs locally; nothing is sent anywhere.
 */
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { courseModules } from "@content/course-modules";
import { parseHtmlSpec, type HtmlRun, type HtmlSpec } from "@/lib/html-check";

const only = process.argv[2];
type Checker = { htmlCheck: { runHtmlChecks(spec: HtmlSpec, html: string): HtmlRun } };

async function main() {
  const bundle = await build({ entryPoints: ["src/lib/html-check/index.ts"], bundle: true, write: false, format: "iife", globalName: "htmlCheck" });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent("<!doctype html><body></body>");
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const run = (spec: HtmlSpec, html: string) => page.evaluate(([s, h]) => (window as unknown as Checker).htmlCheck.runHtmlChecks(s, h), [spec, html] as const);

  let checked = 0;
  let failures = 0;
  for (const [course, modules] of Object.entries(courseModules)) {
    for (const slide of modules.flatMap((m) => m.slides)) {
      if (slide.kind !== "practice" || slide.language !== "html") continue;
      if (only && slide.slug !== only) continue;
      checked++;
      const problems: string[] = [];
      const spec = parseHtmlSpec(slide.setup ?? "");
      if (!spec) problems.push("the setup isn't valid");
      else {
        const solved = await run(spec, slide.solution);
        if (!solved.ok) problems.push(`the solution is broken: ${JSON.stringify(solved.problem)}`);
        else for (const r of solved.results) if (!r.ok) problems.push(`the solution fails "${r.label.en}"`);
        const start = await run(spec, slide.starter);
        if (start.ok && start.passed) problems.push("the starter already passes");
      }
      if (problems.length) {
        failures++;
        console.error(`✗ ${course}/${slide.slug}\n  - ${problems.join("\n  - ")}`);
      }
    }
  }
  await browser.close();
  console.log(`${checked} HTML practices checked, ${failures} failed.`);
  process.exit(failures ? 1 : 0);
}

main();
