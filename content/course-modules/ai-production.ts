import { evalsModule } from "./ai-production-modules/evals";
import { versionsModule } from "./ai-production-modules/versions";
import { releasesModule } from "./ai-production-modules/releases";
import { servingModule } from "./ai-production-modules/serving";
import { reliabilityModule } from "./ai-production-modules/reliability";
import { observabilityModule } from "./ai-production-modules/observability";
import { costModule } from "./ai-production-modules/cost";
import { securityModule } from "./ai-production-modules/security";
import { privacyModule } from "./ai-production-modules/privacy";
import { finalModule } from "./ai-production-modules/final";
import type { ModuleDef } from "./types";

/**
 * The "AI in Production: MLOps and LLMOps" course: evaluation, versions, releases, serving, reliability, monitoring,
 * cost, security, privacy and fairness. Lecture and task texts live in content/course-modules/ai-production/<slide>.<en|uk>.md.
 * Practices run on Pyodide, which has no network, servers or graphics cards, so clocks, traffic and models are
 * simulated; check them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output, which
 * ai-production-modules/course.test.ts checks. Examples with real services have no such block: the tests only parse them.
 */
export const aiProductionModules: ModuleDef[] = [
  evalsModule,
  versionsModule,
  releasesModule,
  servingModule,
  reliabilityModule,
  observabilityModule,
  costModule,
  securityModule,
  privacyModule,
  finalModule,
];
