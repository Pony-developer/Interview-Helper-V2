import { processModule } from "./ai-engineer-interview-modules/process";
import { pythonQuestionsModule } from "./ai-engineer-interview-modules/python-questions";
import { codingModule } from "./ai-engineer-interview-modules/coding";
import { mlQuestionsModule } from "./ai-engineer-interview-modules/ml-questions";
import { dlQuestionsModule } from "./ai-engineer-interview-modules/dl-questions";
import { llmQuestionsModule } from "./ai-engineer-interview-modules/llm-questions";
import { ragAgentQuestionsModule } from "./ai-engineer-interview-modules/rag-agent-questions";
import { designModule } from "./ai-engineer-interview-modules/design";
import { takeHomeModule } from "./ai-engineer-interview-modules/take-home";
import { mockModule } from "./ai-engineer-interview-modules/mock";
import type { ModuleDef } from "./types";

/**
 * The "AI Engineer Interview Preparation" course: the last one of the AI Engineer path. It repeats the other nine as
 * interview questions, live coding, system design, take-home tasks and mock interviews.
 * Lecture and task texts live in content/course-modules/ai-engineer-interview/<slide>.<en|uk>.md.
 * Practices run on Pyodide, so models are prepared answers or small calculations; check them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output, which
 * ai-engineer-interview-modules/course.test.ts checks.
 */
export const aiEngineerInterviewModules: ModuleDef[] = [
  processModule,
  pythonQuestionsModule,
  codingModule,
  mlQuestionsModule,
  dlQuestionsModule,
  llmQuestionsModule,
  ragAgentQuestionsModule,
  designModule,
  takeHomeModule,
  mockModule,
];
