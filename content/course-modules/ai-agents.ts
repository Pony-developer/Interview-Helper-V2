import { patternsModule } from "./ai-agents-modules/patterns";
import { loopModule } from "./ai-agents-modules/loop";
import { toolsModule } from "./ai-agents-modules/tools";
import { contextModule } from "./ai-agents-modules/context";
import { memoryModule } from "./ai-agents-modules/memory";
import { mcpModule } from "./ai-agents-modules/mcp";
import { severalModule } from "./ai-agents-modules/several";
import { safetyModule } from "./ai-agents-modules/safety";
import { testingModule } from "./ai-agents-modules/testing";
import { finalModule } from "./ai-agents-modules/final";
import type { ModuleDef } from "./types";

/**
 * The "AI Agents" course: from the agent loop and tools to memory, planning, the Model Context Protocol, several
 * agents, permissions and evaluation. Lecture and task texts live in content/course-modules/ai-agents/<slide>.<en|uk>.md.
 * Practices run on Pyodide, which has no network or processes, so scripted models and in-memory tools stand in for
 * real ones; check them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output, which
 * ai-agents-modules/course.test.ts checks. Calls to a real API have no such block: the tests only parse them.
 */
export const aiAgentsModules: ModuleDef[] = [
  patternsModule,
  loopModule,
  toolsModule,
  contextModule,
  memoryModule,
  mcpModule,
  severalModule,
  safetyModule,
  testingModule,
  finalModule,
];
