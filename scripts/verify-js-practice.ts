/**
 * Runs every JavaScript and TypeScript practice of the courses with the runner learners use in the browser and checks that
 *   - the reference solution prints exactly `expectedOutput`, without errors, and
 *   - the starter code does NOT (otherwise the task is already solved).
 *
 *   npx tsx scripts/verify-js-practice.ts           check
 *   npx tsx scripts/verify-js-practice.ts --write   also write the solutions' output into `expectedOutput` in
 *                                                   content/course-modules/javascript-modules and the task texts
 * Everything runs locally; nothing is sent anywhere.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { courseModules } from "@content/course-modules";
import { runJs } from "@/lib/runner/js";
import { transpileTs } from "@/lib/runner/ts";
import { createNestRuntime } from "@/lib/nest-sim";

const normalize = (s: string) =>
  s
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+(\n|$)/g, "$1")
    .replace(/[ \t\n]+$/, "");

const write = process.argv.includes("--write");

function onUnhandledRejection(listener: (reason: unknown) => void) {
  process.on("unhandledRejection", listener);
  return () => process.off("unhandledRejection", listener);
}

/** Replaces the expected output in the module file and in the last ```text block of the task texts. */
function writeExpected(course: string, slug: string, output: string) {
  const root = path.join(process.cwd(), "content", "course-modules");
  const dir = path.join(root, `${course}-modules`);
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    const src = readFileSync(file, "utf8");
    const at = src.indexOf(`slug: "${slug}"`);
    if (at === -1) continue;
    const re = /expectedOutput: "(?:[^"\\]|\\.)*"/g;
    re.lastIndex = at;
    const m = re.exec(src);
    if (!m) throw new Error(`${slug}: no expectedOutput after the slug in ${file}`);
    writeFileSync(file, src.slice(0, m.index) + `expectedOutput: ${JSON.stringify(output)}` + src.slice(m.index + m[0].length));
  }
  for (const lang of ["en", "uk"]) {
    const file = path.join(root, course, `${slug}.${lang}.md`);
    if (!existsSync(file)) continue; // a course taught in English has no Ukrainian texts
    const src = readFileSync(file, "utf8");
    writeFileSync(file, src.replace(/```text\n[\s\S]*?```(?![\s\S]*```text)/, () => `\`\`\`text\n${output.trimEnd()}\n\`\`\``));
  }
}

async function main() {
  let failures = 0;
  let checked = 0;
  for (const [course, modules] of Object.entries(courseModules)) {
    for (const slide of modules.flatMap((m) => m.slides)) {
      if (slide.kind !== "practice" || (slide.language !== "javascript" && slide.language !== "typescript")) continue;
      const label = `${course}/${slide.slug}`;
      checked++;
      const ts = slide.language === "typescript";
      // TypeScript is compiled the way the learner's browser compiles it (src/lib/runner/js-worker.ts).
      const run = async (code: string) => {
        if (!ts) return runJs(code, onUnhandledRejection);
        const compiled = await transpileTs(code);
        if (!compiled.ok) return { status: "syntax-error", message: compiled.message } as const;
        // Programs that import "@nestjs/..." run on the NestJS simulator, as in the browser.
        const extend = compiled.nest ? ({ print }: { print: (...args: unknown[]) => void }) => ({ __nestRequire: createNestRuntime({ print }).require }) : undefined;
        return runJs(compiled.code, onUnhandledRejection, extend);
      };

      const solved = await run(slide.solution);
      if (solved.status !== "ok" || solved.error) {
        failures++;
        console.error(`✗ ${label}: the solution fails\n${JSON.stringify(solved, null, 2)}`);
        continue;
      }
      if (normalize(solved.output) !== normalize(slide.expectedOutput)) {
        if (!write) {
          failures++;
          console.error(`✗ ${label}: the solution prints\n${solved.output}\n--- but expected\n${slide.expectedOutput}`);
          continue;
        }
        writeExpected(course, slide.slug, solved.output);
        console.log(`✎ ${label}: expected output written`);
      }

      const starter = await run(slide.starter);
      if (starter.status === "ok" && !starter.error && normalize(starter.output) === normalize(solved.output)) {
        failures++;
        console.error(`✗ ${label}: the starter code already passes`);
      }
      // A starter may pollute the shared prototype on purpose (safe-merge); in the browser every run is fresh.
      for (const key of Object.keys(Object.prototype)) delete (Object.prototype as Record<string, unknown>)[key];
    }
  }
  console.log(`${checked} JavaScript and TypeScript practices checked, ${failures} failed.`);
  process.exit(failures ? 1 : 0);
}

main();
