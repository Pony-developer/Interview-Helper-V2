/**
 * Runs every Git practice of the courses on the Git simulator (the engine learners use in the
 * browser) and checks that
 *   - the setup script runs without errors (its last command may fail on purpose, e.g. a conflict),
 *   - every command of the reference solution succeeds,
 *   - the solution's repository snapshot is exactly `expectedOutput`, and
 *   - the starter does NOT already pass.
 *
 *   npx tsx scripts/verify-git-practice.ts           check
 *   npx tsx scripts/verify-git-practice.ts --write   also write the snapshots into `expectedOutput`
 *   npx tsx scripts/verify-git-practice.ts --only=<slug> --show   print the transcript of one practice
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { courseModules } from "@content/course-modules";
import { checkGitPractice } from "@/lib/git-sim/verify";

const write = process.argv.includes("--write");
const show = process.argv.includes("--show");
const only = process.argv.find((a) => a.startsWith("--only="))?.slice("--only=".length);

/** Replaces the `expectedOutput` of the practice `slug` in whichever content file defines it. */
function writeExpected(slug: string, output: string) {
  const dir = path.join(process.cwd(), "content", "course-modules");
  const files = readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.endsWith("-modules"))
    .flatMap((d) => readdirSync(path.join(dir, d.name)).map((f) => path.join(dir, d.name, f)));
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    const at = src.indexOf(`slug: "${slug}"`);
    if (at === -1) continue;
    const re = /expectedOutput:\s*("(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g;
    re.lastIndex = at;
    const m = re.exec(src);
    if (!m) throw new Error(`${slug}: no expectedOutput after the slug in ${file}`);
    writeFileSync(file, src.slice(0, m.index) + `expectedOutput: ${JSON.stringify(output)}` + src.slice(m.index + m[0].length));
    return;
  }
  throw new Error(`${slug}: content file not found`);
}

let failures = 0;
let checked = 0;
for (const [course, modules] of Object.entries(courseModules)) {
  for (const slide of modules.flatMap((m) => m.slides)) {
    if (slide.kind !== "practice" || slide.language !== "git") continue;
    if (only && slide.slug !== only) continue;
    checked++;
    const label = `${course}/${slide.slug}`;
    const result = checkGitPractice(slide.setup ?? "", slide.solution, slide.starter, slide.expectedOutput);
    if (show) {
      for (const e of [...result.run.setup, ...result.run.transcript]) console.log(`$ ${e.command}${e.error ? "   [ERROR]" : ""}\n${e.output}`);
      console.log(`--- snapshot\n${result.run.output}\n`);
    }
    const problems = result.problems.filter((p) => !(write && p.startsWith("snapshot")));
    if (write && result.problems.some((p) => p.startsWith("snapshot"))) {
      writeExpected(slide.slug, result.run.output);
      console.log(`✎ ${label}: expected snapshot written`);
    }
    if (problems.length) {
      failures++;
      console.error(`✗ ${label}\n  - ${problems.join("\n  - ")}`);
    } else console.log(`✓ ${label}`);
  }
}
console.log(`${checked} Git practices checked, ${failures} failed.`);
process.exit(failures ? 1 : 0);
