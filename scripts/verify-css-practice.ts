/**
 * Checks every CSS practice of the courses in a real browser (Playwright's Chromium), with the checker learners use:
 *   - the HTML and the checklist are valid and the reference solution passes every check,
 *   - the starter does NOT already pass.
 *
 *   npx tsx scripts/verify-css-practice.ts [slide-slug]
 * Everything runs locally; nothing is sent anywhere.
 */
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { courseModules } from "@content/course-modules";
import { parseCssSpec, passingCssOutput, type CssRun, type CssSpec } from "@/lib/css-check";

const only = process.argv[2];
type Checker = { cssCheck: { runCssChecks(spec: CssSpec, css: string): Promise<CssRun> } };

async function main() {
  const bundle = await build({ entryPoints: ["src/lib/css-check/index.ts"], bundle: true, write: false, format: "iife", globalName: "cssCheck" });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent("<!doctype html><body></body>");
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const run = (spec: CssSpec, css: string) => page.evaluate(([s, c]) => (window as unknown as Checker).cssCheck.runCssChecks(s, c), [spec, css] as const);

  let checked = 0;
  let failures = 0;
  for (const [course, modules] of Object.entries(courseModules)) {
    for (const slide of modules.flatMap((m) => m.slides)) {
      if (slide.kind !== "practice" || slide.language !== "css") continue;
      if (only && slide.slug !== only) continue;
      checked++;
      const problems: string[] = [];
      const spec = parseCssSpec(slide.setup ?? "");
      if (!spec) problems.push("the setup isn't valid");
      else {
        if (new Set(spec.checks.map((c) => c.id)).size !== spec.checks.length) problems.push("duplicate check ids");
        if (slide.expectedOutput !== passingCssOutput(spec.checks)) problems.push("expectedOutput doesn't list every check as passed");
        // One check at a time, so a rule that can't be read is reported with its check.
        for (const check of spec.checks) {
          try {
            const solved = await run({ ...spec, checks: [check] }, slide.solution);
            if (!solved.ok) problems.push(`the solution is broken: ${solved.error}`);
            else if (!solved.passed) problems.push(`the solution fails "${check.id}": ${check.rules.join(" | ")}`);
          } catch (e) {
            problems.push(`"${check.id}" can't be checked: ${String(e).split("\n")[0]}`);
          }
        }
        const start = problems.length ? null : await run(spec, slide.starter);
        if (start?.ok && start.passed) problems.push("the starter already passes");
      }
      if (problems.length) {
        failures++;
        console.error(`✗ ${course}/${slide.slug}\n  - ${problems.join("\n  - ")}`);
      }
    }
  }
  await browser.close();
  console.log(`${checked} CSS practices checked, ${failures} failed.`);
  process.exit(failures ? 1 : 0);
}

main();
