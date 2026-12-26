/**
 * Runs every Python practice of the courses with the runner learners use in the browser and checks that
 *   - the reference solution prints exactly `expectedOutput`, without errors, and
 *   - the starter code does NOT (otherwise the task is already solved).
 *
 *   npx tsx scripts/verify-python-practice.ts                 check
 *   npx tsx scripts/verify-python-practice.ts --write         also write the solutions' output into `expectedOutput`
 *                                                             in content/course-modules/<course>-modules and the task texts
 *   npx tsx scripts/verify-python-practice.ts cart-totals …   only these practices
 * Everything runs locally; the first run downloads the Python packages the practices import.
 */
import { spawn } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { courseModules } from "@content/course-modules";
import { runPythonInNode } from "@/lib/runner/python-node";

/** Every run starts a new interpreter (over a second of CPU), so a full check is split between processes. */
const PROCESSES = 4;

const normalize = (s: string) =>
  s
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+(\n|$)/g, "$1")
    .replace(/[ \t\n]+$/, "");

const args = process.argv.slice(2);
const write = args.includes("--write");
const part = args.find((a) => a.startsWith("--part="))?.slice(7);
const only = args.filter((a) => !a.startsWith("--"));

const practices = Object.entries(courseModules).flatMap(([course, modules]) =>
  modules
    .flatMap((m) => m.slides)
    .flatMap((slide) => (slide.kind === "practice" && slide.language === "python" && (!only.length || only.includes(slide.slug)) ? [{ course, slide }] : [])),
);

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
    if (!existsSync(file)) continue;
    const src = readFileSync(file, "utf8");
    writeFileSync(file, src.replace(/```text\n(?:(?!```)[\s\S])*```(?![\s\S]*```text)/, () => `\`\`\`text\n${output.trimEnd()}\n\`\`\``));
  }
}

async function check() {
  let failures = 0;
  // Two processes must not rewrite the same module file, so --write runs in one process.
  const [index, count] = (part ?? "0/1").split("/").map(Number);
  for (const { course, slide } of practices.filter((_, i) => i % count === index)) {
    const label = `${course}/${slide.slug}`;
    const solved = await runPythonInNode(slide.solution);
    if (solved.status !== "ok" || solved.error) {
      failures++;
      console.error(`✗ ${label}: the solution fails\n${solved.status === "ok" ? `${solved.output}\n${solved.error}` : JSON.stringify(solved)}`);
      continue;
    }
    if (normalize(solved.output) !== normalize(slide.expectedOutput)) {
      if (!write) {
        failures++;
        console.error(`✗ ${label}: the solution prints\n${solved.output}\n--- but expected\n${slide.expectedOutput}`);
        continue;
      }
      writeExpected(course, slide.slug, solved.output);
      console.log(`✎ ${label}: expected output written\n${solved.output}`);
    }
    const starter = await runPythonInNode(slide.starter);
    if (starter.status === "syntax-error") {
      failures++;
      console.error(`✗ ${label}: the starter code doesn't parse\n${starter.message}`);
    } else if (starter.status === "ok" && !starter.error && normalize(starter.output) === normalize(solved.output)) {
      failures++;
      console.error(`✗ ${label}: the starter code already passes`);
    }
  }
  return failures;
}

/** Runs this script once per part and adds up the exit codes. */
async function checkInParallel() {
  const codes = await Promise.all(
    Array.from({ length: PROCESSES }, (_, i) =>
      new Promise<number>((resolve) => {
        const child = spawn(process.execPath, [...process.execArgv, process.argv[1], ...args, `--part=${i}/${PROCESSES}`], { stdio: "inherit" });
        child.on("exit", (code) => resolve(code ?? 1));
      }),
    ),
  );
  return codes.reduce((a, b) => a + b, 0);
}

async function main() {
  const failures = write || part || practices.length < PROCESSES ? await check() : await checkInParallel();
  if (!part) console.log(`${practices.length} Python practices checked, ${failures} failed.`);
  process.exit(part ? Math.min(failures, 100) : failures ? 1 : 0);
}

main();
