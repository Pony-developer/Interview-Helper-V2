/**
 * The Git simulator used by the Git course: a deterministic, in-memory Git (commits, branches,
 * merges with conflicts, rebase, cherry-pick, stash, tags, remotes, git-flow) behind a small shell.
 * It runs the same in the browser (practices, playground) and in Node (tests, verify script).
 */
import { canonicalNumbers, snapshot } from "./snapshot";
import { newRepo, runScript, type TranscriptEntry } from "./shell";
import type { Repo } from "./repo";

export { Repo, short, firstLine } from "./repo";
export { runLine, runScript, scriptLines, newRepo, type TranscriptEntry } from "./shell";
export { snapshot, canonicalNumbers } from "./snapshot";
export { layoutGraph, type GraphRow } from "./graph";
export { statusText } from "./commands";

export type PracticeRun = {
  repo: Repo;
  setup: TranscriptEntry[];
  transcript: TranscriptEntry[];
  /** The graded snapshot of the final repository. */
  output: string;
  /** The setup script itself failed (a broken task, not the learner's fault). */
  setupFailed: boolean;
};

/** Runs a practice: the task's setup script, then the learner's commands, then takes the snapshot. */
export function runGitPractice(setup: string, code: string): PracticeRun {
  const repo = newRepo();
  const setupTranscript = runScript(repo, setup);
  const transcript = runScript(repo, code);
  return {
    repo,
    setup: setupTranscript,
    transcript,
    output: snapshot(repo),
    setupFailed: setupTranscript.some((e) => e.error),
  };
}

/** Visible commits for drawing: every commit reachable from a ref, newest first. */
export function graphCommits(repo: Repo) {
  if (!repo.initialized) return [];
  const numbers = canonicalNumbers(repo);
  return repo.revList(repo.allTips()).map((c) => ({ ...c, number: numbers.get(c.id) ?? 0 }));
}
