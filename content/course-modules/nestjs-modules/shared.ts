import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

/**
 * A NestJS practice: a one-file Nest application in TypeScript. It imports "@nestjs/...", so the learner's
 * browser runs it on the NestJS simulator (src/lib/nest-sim) and grades it by what console.log prints.
 * Every practice ends with checks that start the application and send it requests with supertest.
 * Check every solution and starter, or rewrite the expected outputs, with:
 *   npx tsx scripts/verify-js-practice.ts [--write]
 */
export function nestPractice(p: { slug: string; title: Localized; starter: string; solution: string; expectedOutput: string; maxScore?: number }): SlideDef {
  return { kind: "practice", language: "typescript", maxScore: 5, ...p };
}
