import { passingOutput, type ConfigFormat, type Rule } from "@/lib/config-check";
import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

/** One requirement of a config practice: id, label in English and Ukrainian, and the rules that must all hold. */
export type CheckDef = [id: string, en: string, uk: string, ...rules: Rule[]];

/**
 * A practice where the learner writes one DevOps file, graded by a checklist (src/lib/config-check).
 * Check every solution and starter with:
 *   npx tsx scripts/verify-config-practice.ts
 */
export function configPractice(p: {
  slug: string;
  title: Localized;
  file: string;
  format: ConfigFormat;
  checks: CheckDef[];
  starter: string;
  solution: string;
  maxScore?: number;
}): SlideDef {
  const checks = p.checks.map(([id, en, uk, ...rules]) => ({ id, label: { en, uk }, rules }));
  return {
    kind: "practice",
    language: "config",
    slug: p.slug,
    title: p.title,
    setup: JSON.stringify({ file: p.file, format: p.format, checks }),
    starter: p.starter,
    solution: p.solution,
    expectedOutput: passingOutput(checks),
    maxScore: p.maxScore ?? 5,
  };
}

/** A SQL practice on PostgreSQL in the browser; `expectedOutput` is written by scripts/verify-sql-practice.ts --write. */
export function sqlPractice(p: {
  slug: string;
  title: Localized;
  setup: string;
  starter: string;
  solution: string;
  expectedOutput: string;
}): SlideDef {
  return { kind: "practice", language: "sql", maxScore: 5, ...p };
}
