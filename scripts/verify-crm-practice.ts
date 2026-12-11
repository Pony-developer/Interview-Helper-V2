/**
 * Checks every practice for the Dynamics CRM emulator (src/lib/crm-sim): the reference solution passes its
 * whole checklist, and the starter doesn't.
 *
 *   npx tsx scripts/verify-crm-practice.ts [slide-slug]
 * With a slug it also prints what every command of the solution answered.
 */
import { courseModules } from "@content/course-modules";
import { applyWork, parseCrmSpec, prepareSession, runCrmChecks } from "@/lib/crm-sim";

const only = process.argv[2];

async function main() {
  let checked = 0;
  let failures = 0;
  for (const [course, modules] of Object.entries(courseModules)) {
    for (const slide of modules.flatMap((m) => m.slides)) {
      if (slide.kind !== "practice" || slide.language !== "crm") continue;
      if (only && slide.slug !== only) continue;
      checked++;
      const problems: string[] = [];
      const spec = parseCrmSpec(slide.setup ?? "");
      if (!spec) problems.push("the setup isn't valid");
      else {
        if (only) {
          const session = await prepareSession(spec);
          for (const e of await applyWork(session, spec, slide.solution)) console.log(`> ${e.command}\n${e.text}${e.grid ? `\n${JSON.stringify(e.grid)}` : ""}`);
        }
        const solved = await runCrmChecks(spec, slide.solution);
        if (!solved.ok) problems.push(`the solution fails: ${solved.error}`);
        else for (const r of solved.results) if (!r.ok) problems.push(`the solution fails the check "${spec.checks.find((c) => c.id === r.id)?.label.en}"`);
        const start = await runCrmChecks(spec, slide.starter);
        if (start.ok && start.passed) problems.push("the starter already passes");
      }
      if (problems.length) {
        failures++;
        console.error(`✗ ${course}/${slide.slug}\n  - ${problems.join("\n  - ")}`);
      }
    }
  }
  console.log(`${checked} CRM practices checked, ${failures} failed.`);
  process.exit(failures ? 1 : 0);
}

main();
