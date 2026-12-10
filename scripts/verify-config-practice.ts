/**
 * Checks every config practice of the courses (Dockerfiles, YAML, pipelines, Terraform…):
 *   - the checklist is valid and the reference solution passes all of it,
 *   - the starter does NOT already pass.
 *
 *   npx tsx scripts/verify-config-practice.ts [slide-slug]
 * Everything runs locally; nothing is executed or sent anywhere.
 */
import { courseModules } from "@content/course-modules";
import { checkConfigPractice } from "@/lib/config-check";

const only = process.argv[2];
let checked = 0;
let failures = 0;
for (const [course, modules] of Object.entries(courseModules)) {
  for (const slide of modules.flatMap((m) => m.slides)) {
    if (slide.kind !== "practice" || slide.language !== "config") continue;
    if (only && slide.slug !== only) continue;
    checked++;
    const problems = checkConfigPractice(slide.setup ?? "", slide.solution, slide.starter, slide.expectedOutput);
    if (problems.length) {
      failures++;
      console.error(`✗ ${course}/${slide.slug}\n  - ${problems.join("\n  - ")}`);
    } else console.log(`✓ ${course}/${slide.slug}`);
  }
}
console.log(`${checked} config practices checked, ${failures} failed.`);
process.exit(failures ? 1 : 0);
