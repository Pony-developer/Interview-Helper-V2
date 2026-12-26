import { advancedCsharpModules } from "./advanced-csharp";
import { aiMathModules } from "./ai-math";
import { algorithmsModules } from "./algorithms";
import { csharpModules } from "./csharp";
import { cssModules } from "./css";
import { cybersecurityModules } from "./cybersecurity";
import { databasesModules } from "./databases";
import { designPatternsModules } from "./design-patterns";
import { devopsModules } from "./devops";
import { dotnetInterviewModules } from "./dotnet-interview";
import { dynamicsCrmModules } from "./dynamics-crm";
import { englishIntermediateModules } from "./english-intermediate";
import { englishUpperModules } from "./english-upper-intermediate";
import { englishVocabularyModules } from "./english-vocabulary";
import { frontendInterviewModules } from "./frontend-interview";
import { gitModules } from "./git";
import { htmlModules } from "./html";
import { javascriptModules } from "./javascript";
import { logicModules } from "./logic-thinking";
import { nestjsModules } from "./nestjs";
import { machineLearningModules } from "./machine-learning";
import { deepLearningModules } from "./deep-learning";
import { llmEngineeringModules } from "./llm-engineering";
import { ragModules } from "./rag";
import { aiAgentsModules } from "./ai-agents";
import { aiEngineerInterviewModules } from "./ai-engineer-interview";
import { aiProductionModules } from "./ai-production";
import { pythonDataAnalysisModules } from "./python-data-analysis";
import { pythonModules } from "./python";
import { systemDesignModules } from "./system-design";
import { typescriptModules } from "./typescript";
import type { ModuleDef } from "./types";

export type { Localized, ModuleDef, QuizQuestionDef, SlideDef } from "./types";

/** Modules per course slug. A course without an entry has no published modules yet. */
export const courseModules: Record<string, ModuleDef[]> = {
  "advanced-csharp": advancedCsharpModules,
  "ai-math": aiMathModules,
  algorithms: algorithmsModules,
  csharp: csharpModules,
  css: cssModules,
  cybersecurity: cybersecurityModules,
  databases: databasesModules,
  "design-patterns": designPatternsModules,
  devops: devopsModules,
  "dotnet-interview": dotnetInterviewModules,
  "dynamics-crm": dynamicsCrmModules,
  "english-intermediate": englishIntermediateModules,
  "english-upper-intermediate": englishUpperModules,
  "english-vocabulary": englishVocabularyModules,
  "frontend-interview": frontendInterviewModules,
  git: gitModules,
  html: htmlModules,
  javascript: javascriptModules,
  "logic-thinking": logicModules,
  nestjs: nestjsModules,
  python: pythonModules,
  "python-data-analysis": pythonDataAnalysisModules,
  "machine-learning": machineLearningModules,
  "deep-learning": deepLearningModules,
  "llm-engineering": llmEngineeringModules,
  rag: ragModules,
  "ai-agents": aiAgentsModules,
  "ai-production": aiProductionModules,
  "ai-engineer-interview": aiEngineerInterviewModules,
  "system-design": systemDesignModules,
  typescript: typescriptModules,
};

/** Courses taught in English: their texts exist once, as <slide>.en.md, and are shown in both interface languages. */
export const ENGLISH_ONLY_COURSES: ReadonlySet<string> = new Set(["logic-thinking"]);
