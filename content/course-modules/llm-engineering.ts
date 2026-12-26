import { modelsModule } from "./llm-engineering-modules/models";
import { promptsModule } from "./llm-engineering-modules/prompts";
import { promptWorkModule } from "./llm-engineering-modules/prompt-work";
import { apisModule } from "./llm-engineering-modules/apis";
import { structuredModule } from "./llm-engineering-modules/structured";
import { toolsModule } from "./llm-engineering-modules/tools";
import { conversationsModule } from "./llm-engineering-modules/conversations";
import { mediaModule } from "./llm-engineering-modules/media";
import { costModule } from "./llm-engineering-modules/cost";
import { finalModule } from "./llm-engineering-modules/final";
import type { ModuleDef } from "./types";

/**
 * The "LLM Engineering" course: from tokens and prompts to model APIs, structured output, tools, streaming, images,
 * cost and a finished feature. Lecture and task texts live in content/course-modules/llm-engineering/<slide>.<en|uk>.md.
 * Practices run on Pyodide, which has no network, so scripted models with the shapes of a real API stand in for it;
 * check them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output, which
 * llm-engineering-modules/course.test.ts checks. Calls to a real API have no such block: the tests only parse them.
 */
export const llmEngineeringModules: ModuleDef[] = [
  modelsModule,
  promptsModule,
  promptWorkModule,
  apisModule,
  structuredModule,
  toolsModule,
  conversationsModule,
  mediaModule,
  costModule,
  finalModule,
];
