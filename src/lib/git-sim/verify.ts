/** Checks of an authored Git practice, shared by the verify script and the unit tests. */
import { runGitPractice } from "./index";

const normalize = (s: string) =>
  s
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+(\n|$)/g, "$1")
    .replace(/[ \t\n]+$/, "");

export function checkGitPractice(setup: string, solution: string, starter: string, expectedOutput: string) {
  const run = runGitPractice(setup, solution);
  const problems: string[] = [];
  // The last setup command may fail on purpose (a merge left in conflict for the learner to resolve).
  const setupErrors = run.setup.slice(0, -1).filter((e) => e.error);
  for (const e of setupErrors) problems.push(`setup command failed: ${e.command}\n${e.output}`);
  // A solution line ending in "# expect-error" fails on purpose (a conflicted merge, a rejected push).
  for (const e of run.transcript) {
    const expected = /#\s*expect-error/.test(e.command);
    if (e.error && !expected) problems.push(`solution command failed: ${e.command}\n${e.output}`);
    if (!e.error && expected) problems.push(`solution command was expected to fail but succeeded: ${e.command}`);
  }
  if (normalize(run.output) !== normalize(expectedOutput)) problems.push(`snapshot differs from expectedOutput:\n${run.output}`);
  const fromStarter = runGitPractice(setup, starter);
  if (normalize(fromStarter.output) === normalize(run.output)) problems.push("the starter already passes");
  return { run, problems };
}
