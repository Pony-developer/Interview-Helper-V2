import { gettingStartedModule, historyModule, recordingChangesModule } from "./git-modules/basics";
import { branchesModule, mergingModule } from "./git-modules/branching";
import { remotesModule, stashTagsModule, workflowsModule } from "./git-modules/collaboration";
import { dynamicsGitModule, gitflowModule, interviewModule } from "./git-modules/gitflow";
import { rewritingModule, undoingModule } from "./git-modules/rewriting";
import type { ModuleDef } from "./types";

/**
 * The "Git and Git Flow" course: from the first commit to branching, merging and conflicts, rebase,
 * undoing mistakes, remotes and team workflows, Git Flow (by hand and with the git-flow tool) and
 * Git in Dynamics 365 projects. Lecture and task texts live in content/course-modules/git/<slide>.<en|uk>.md.
 * Practices run on the in-browser Git simulator (src/lib/git-sim) and are graded by the repository
 * snapshot. Check and regenerate the expected snapshots with:
 *   npx tsx scripts/verify-git-practice.ts [--write]
 */
export const gitModules: ModuleDef[] = [
  gettingStartedModule,
  recordingChangesModule,
  historyModule,
  branchesModule,
  mergingModule,
  rewritingModule,
  undoingModule,
  stashTagsModule,
  remotesModule,
  workflowsModule,
  gitflowModule,
  dynamicsGitModule,
  interviewModule,
];
