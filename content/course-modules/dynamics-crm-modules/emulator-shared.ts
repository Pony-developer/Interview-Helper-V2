import { fetchRows, passingCrmOutput, type CrmCheck, type CrmMode, type CrmRule } from "@/lib/crm-sim/checks";
import { newOrg } from "@/lib/crm-sim/seed";
import type { Localized, SlideDef } from "../types";

export { L, lecture, q, quiz } from "../git-modules/shared";

/** One line of a CRM practice's checklist. The rules are described in src/lib/crm-sim/checks.ts. */
export const check = (id: string, label: Localized, ...rules: CrmRule[]): CrmCheck => ({ id, label, rules });

/** A check that first runs commands in a copy of the learner's environment; the last one may fail. */
export const after = (id: string, label: Localized, run: string[], ...rules: CrmRule[]): CrmCheck => ({ id, label, run, rules });

const STARTERS: Record<CrmMode, string> = {
  app: "# Work in the emulator, or write commands here one per line\n",
  webapi: "# One request after another, for example:\n# GET accounts?$select=name\n",
  fetch: "<fetch>\n  <entity name=\"\">\n\n  </entity>\n</fetch>\n",
  form: "",
  plugin: "",
};

type CrmPractice = {
  slug: string;
  title: Localized;
  mode: CrmMode;
  /** Commands that prepare the environment. */
  seed?: string;
  plugins?: string;
  script?: string;
  /** Commands that run right after the learner's code is loaded (plug-in steps). */
  register?: string[];
  /** Commands that show the code at work after "Run". */
  demo?: string[];
  starter?: string;
  solution: string;
  checks: CrmCheck[];
  maxScore?: number;
};

/**
 * A practice in the Dynamics CRM emulator (src/lib/crm-sim), graded by a checklist. Every solution and
 * starter is checked by tests/unit/crm-sim.test.ts and scripts/verify-crm-practice.ts.
 * The task text lives in content/course-modules/dynamics-crm/<slug>.<en|uk>.md.
 */
export function crmPractice({ slug, title, starter, solution, maxScore, ...spec }: CrmPractice): SlideDef {
  return {
    kind: "practice",
    language: "crm",
    slug,
    title,
    setup: JSON.stringify(spec),
    starter: starter ?? STARTERS[spec.mode],
    solution,
    expectedOutput: passingCrmOutput(spec.checks),
    maxScore: maxScore ?? 5,
  };
}

/** A FetchXML practice: the query must return the rows the solution returns. `checks` come on top. */
export function fetchPractice(p: { slug: string; title: Localized; rows: Localized; solution: string; ordered?: boolean; starter?: string; checks?: CrmCheck[] }): SlideDef {
  return crmPractice({
    slug: p.slug,
    title: p.title,
    mode: "fetch",
    starter: p.starter,
    solution: p.solution,
    checks: [check("rows", p.rows, { rows: fetchRows(newOrg(), p.solution), ordered: p.ordered }), ...(p.checks ?? [])],
  });
}

/** Ids of the sample records: `recordId("account", 1)` is Contoso. */
const PREFIX = { account: "acc00000", contact: "c0a00000", lead: "1ead0000", opportunity: "0bb00000", incident: "ca5e0000" };
export const recordId = (table: keyof typeof PREFIX, n: number) => `${PREFIX[table]}-0000-4000-8000-${String(n).padStart(12, "0")}`;
