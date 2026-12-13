import { advancedStructuresModule } from "./algorithms-modules/advanced-structures";
import { arraysStringsModule } from "./algorithms-modules/arrays-strings";
import { backtrackingModule } from "./algorithms-modules/backtracking";
import { binarySearchModule } from "./algorithms-modules/binary-search";
import { bitsMathModule } from "./algorithms-modules/bits-math";
import { bstModule } from "./algorithms-modules/bst";
import { complexityModule } from "./algorithms-modules/complexity";
import { dpAdvancedModule } from "./algorithms-modules/dp-advanced";
import { dpBasicsModule } from "./algorithms-modules/dp-basics";
import { graphsModule } from "./algorithms-modules/graphs";
import { greedyModule } from "./algorithms-modules/greedy";
import { hashingModule } from "./algorithms-modules/hashing";
import { heapsModule } from "./algorithms-modules/heaps";
import { interviewModule } from "./algorithms-modules/interview";
import { linkedListsModule } from "./algorithms-modules/linked-lists";
import { recursionModule } from "./algorithms-modules/recursion";
import { sortingModule } from "./algorithms-modules/sorting";
import { stacksQueuesModule } from "./algorithms-modules/stacks-queues";
import { stringAlgorithmsModule } from "./algorithms-modules/string-algorithms";
import { treesModule } from "./algorithms-modules/trees";
import { weightedGraphsModule } from "./algorithms-modules/weighted-graphs";
import type { ModuleDef } from "./types";

/**
 * The "Algorithms and Data Structures" course: complexity, the classic data structures and the algorithm
 * families interviews test, organised around reusable patterns, with a quiz and C# practices in every module.
 * Lecture and task texts live in content/course-modules/algorithms/<slide>.<en|uk>.md.
 * The C# practices are plain C# 7 (they run on Wandbox with Mono) and are checked with:
 *   npx tsx scripts/verify-course-practice.ts algorithms
 */
export const algorithmsModules: ModuleDef[] = [
  complexityModule,
  arraysStringsModule,
  hashingModule,
  linkedListsModule,
  stacksQueuesModule,
  recursionModule,
  backtrackingModule,
  sortingModule,
  binarySearchModule,
  treesModule,
  bstModule,
  heapsModule,
  graphsModule,
  weightedGraphsModule,
  advancedStructuresModule,
  greedyModule,
  dpBasicsModule,
  dpAdvancedModule,
  stringAlgorithmsModule,
  bitsMathModule,
  interviewModule,
];
