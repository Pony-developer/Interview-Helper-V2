/**
 * Checks for "config" practices: the learner writes one DevOps file (a Dockerfile, a Kubernetes manifest,
 * a pipeline, Terraform, nginx, a shell script…) and a list of rules says what it must contain.
 *
 * Nothing is executed: YAML is parsed and queried by path, every other format is compared as normalized
 * text (comments removed, `\` continuations joined, spaces collapsed). The checklist lives in the slide's
 * `setup` as JSON, so learners see what is checked; the "output" that the server grades is one line per
 * check ("[x] id" or "[ ] id"). Pure code: runs in the browser, in the admin editor and in tests.
 */
import { isMap, isScalar, parseAllDocuments } from "yaml";
import type { Localized } from "@content/course-modules/types";

export type ConfigFormat = "yaml" | "dockerfile" | "shell" | "hcl" | "nginx" | "text";

/** A query into parsed YAML. See `resolvePath` for the path syntax. */
export type PathRule = {
  path: string;
  /** Only look in documents of this kind: "Deployment" or "Deployment/web" (kind/metadata.name). */
  doc?: string;
  /** true: the path must lead to a value (this is also the default); false: it must not. */
  exists?: boolean;
  /** At least one value equals this (numbers, booleans and strings compare by their text). */
  eq?: string | number | boolean;
  /** At least one value matches this case-insensitive regular expression. */
  re?: string;
  /** No value matches. */
  not?: string;
  /** There is at least one value and all of them match. */
  every?: string;
  /** At least one value is a number within the limits. */
  min?: number;
  max?: number;
};

/** A search in the normalized text (regular expressions: case-insensitive, ^ and $ match at lines). */
export type TextRule = {
  has?: string;
  not?: string;
  /** Lines matching these appear in this order. */
  order?: string[];
  /** `has` must match at least this many times. */
  times?: number;
  /**
   * Where to search: "final" / "first" is the last / first stage of a Dockerfile; anything else is a
   * regular expression for the line that opens a `{ … }` block (Terraform, nginx).
   */
  in?: string;
};

export type Rule = PathRule | TextRule;
export type ConfigCheck = { id: string; label: Localized; rules: Rule[] };
export type ConfigSpec = { file: string; format: ConfigFormat; checks: ConfigCheck[] };
export type CheckResult = { id: string; label: Localized; ok: boolean };
export type ConfigRun =
  | { ok: true; results: CheckResult[]; output: string; passed: boolean }
  /** The file doesn't parse. `line` is 1-based when known. */
  | { ok: false; error: string; line: number | null };

const FORMATS: ConfigFormat[] = ["yaml", "dockerfile", "shell", "hcl", "nginx", "text"];

/** Reads the checklist from a slide's `setup`; null when it isn't a valid one. */
export function parseSpec(setup: string): ConfigSpec | null {
  try {
    const s = JSON.parse(setup) as ConfigSpec;
    if (typeof s.file !== "string" || !FORMATS.includes(s.format) || !Array.isArray(s.checks) || s.checks.length === 0) return null;
    for (const c of s.checks) if (typeof c.id !== "string" || !c.label?.en || !c.label.uk || !Array.isArray(c.rules) || c.rules.length === 0) return null;
    return s;
  } catch {
    return null;
  }
}

// ── YAML ────────────────────────────────────────────────────────────────────

type Token = { key: string } | { index: number } | { where: string; is: string };

/**
 * Path syntax: `spec.containers[name=web].ports[0].containerPort`. A key applied to a list looks in every
 * item, `*` is every value of a map or list, `["a.b/c"]` quotes a key. Two helpers smooth over YAML's
 * alternative spellings: `@names` (a string, list items or map keys) and `@env` (a list of K=V or a map,
 * always as "K=V").
 */
function tokens(path: string): Token[] {
  const out: Token[] = [];
  for (const m of path.matchAll(/\["([^"]+)"\]|\[(\d+)\]|\[([\w-]+)=([^\]]+)\]|([^.[\]]+)/g)) {
    if (m[1] !== undefined) out.push({ key: m[1] });
    else if (m[2] !== undefined) out.push({ index: Number(m[2]) });
    else if (m[3] !== undefined) out.push({ where: m[3], is: m[4] });
    else out.push({ key: m[5] });
  }
  return out;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const own = (v: unknown, key: string) => (isObject(v) && Object.hasOwn(v, key) ? [v[key]] : []);

function step(value: unknown, token: Token): unknown[] {
  if ("index" in token) return Array.isArray(value) && token.index < value.length ? [value[token.index]] : [];
  if ("where" in token)
    return Array.isArray(value) ? value.filter((v) => isObject(v) && String(v[token.where]) === token.is) : [];
  if (token.key === "*") return Array.isArray(value) ? value : isObject(value) ? Object.values(value) : [];
  if (token.key === "@names") return Array.isArray(value) ? value : isObject(value) ? Object.keys(value) : value == null ? [] : [value];
  if (token.key === "@env")
    return Array.isArray(value) ? value.map(String) : isObject(value) ? Object.entries(value).map(([k, v]) => `${k}=${v ?? ""}`) : [];
  return Array.isArray(value) ? value.flatMap((v) => own(v, token.key)) : own(value, token.key);
}

export function resolvePath(root: unknown, path: string): unknown[] {
  return tokens(path).reduce<unknown[]>((values, token) => values.flatMap((v) => step(v, token)), [root]);
}

const asText = (v: unknown) => (typeof v === "string" ? v : v === null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));

function docMatches(doc: unknown, wanted: string | undefined) {
  if (!wanted) return true;
  const [kind, name] = wanted.split("/");
  if (!isObject(doc) || doc.kind !== kind) return false;
  return !name || (isObject(doc.metadata) && doc.metadata.name === name);
}

function checkPath(rule: PathRule, docs: unknown[]): boolean {
  const found = docs.filter((d) => docMatches(d, rule.doc));
  if (rule.doc && found.length === 0) return false;
  const values = found.flatMap((d) => resolvePath(d, rule.path)).filter((v) => v !== undefined);
  if (rule.exists === false) return values.length === 0;
  if (rule.not !== undefined) return !values.some((v) => new RegExp(rule.not!, "i").test(asText(v)));
  // `{}` counts as a value (emptyDir: {}, podSelector: {}), so "exists" only needs the key.
  if (values.length === 0) return false;
  if (rule.eq !== undefined && !values.some((v) => asText(v) === String(rule.eq))) return false;
  if (rule.re !== undefined && !values.some((v) => new RegExp(rule.re!, "i").test(asText(v)))) return false;
  if (rule.every !== undefined && !values.every((v) => new RegExp(rule.every!, "i").test(asText(v)))) return false;
  if (rule.min !== undefined || rule.max !== undefined)
    return values.some((v) => Number.isFinite(Number(v)) && Number(v) >= (rule.min ?? -Infinity) && Number(v) <= (rule.max ?? Infinity));
  return true;
}

// ── Text formats ────────────────────────────────────────────────────────────

/** Comments removed, `\` continuations joined, spaces collapsed, blank lines dropped. */
export function normalizeText(code: string, format: ConfigFormat): string[] {
  const noComments = code
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((l) => !/^\s*#(?!!)/.test(l) && !(format === "hcl" && /^\s*\/\//.test(l)))
    .map((l) => l.replace(/\s+#\s.*$/, ""))
    .join("\n");
  return noComments
    .replace(/\\[ \t]*\n/g, " ")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** The lines of every `{ … }` block whose opening line matches, including that line. */
function blocks(lines: string[], opening: string): string[] {
  const re = new RegExp(opening, "i");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!re.test(lines[i]) || !lines[i].includes("{")) continue;
    let depth = 0;
    for (let j = i; j < lines.length; j++) {
      out.push(lines[j]);
      depth += (lines[j].match(/{/g) ?? []).length - (lines[j].match(/}/g) ?? []).length;
      if (depth <= 0) break;
    }
  }
  return out;
}

function scope(lines: string[], where: string | undefined): string[] {
  if (!where) return lines;
  if (where === "final" || where === "first") {
    const froms = lines.flatMap((l, i) => (/^FROM /i.test(l) ? [i] : []));
    if (froms.length === 0) return lines;
    return where === "final" ? lines.slice(froms[froms.length - 1]) : lines.slice(0, froms[1]);
  }
  return blocks(lines, where);
}

function checkText(rule: TextRule, all: string[]): boolean {
  const lines = scope(all, rule.in);
  if (rule.in && lines.length === 0) return false;
  const text = lines.join("\n");
  if (rule.has !== undefined && [...text.matchAll(new RegExp(rule.has, "gim"))].length < (rule.times ?? 1)) return false;
  if (rule.not !== undefined && new RegExp(rule.not, "im").test(text)) return false;
  if (rule.order) {
    let from = 0;
    for (const pattern of rule.order) {
      const at = lines.findIndex((l, i) => i >= from && new RegExp(pattern, "i").test(l));
      if (at === -1) return false;
      from = at + 1;
    }
  }
  return true;
}

const INSTRUCTIONS = new Set(
  "ADD ARG CMD COPY ENTRYPOINT ENV EXPOSE FROM HEALTHCHECK LABEL MAINTAINER ONBUILD RUN SHELL STOPSIGNAL USER VOLUME WORKDIR".split(" "),
);

function textError(lines: string[], format: ConfigFormat): string | null {
  if (format === "dockerfile") {
    if (lines.some((l) => l.includes("<<"))) return null; // heredocs span lines we don't parse
    const bad = lines.find((l) => !INSTRUCTIONS.has(l.split(" ")[0].toUpperCase()));
    if (bad) return `unknown instruction: ${bad.split(" ")[0]}`;
    const first = lines.find((l) => !/^ARG /i.test(l));
    if (first && !/^FROM /i.test(first)) return "no build stage: the first instruction must be FROM";
  }
  if (format === "hcl" || format === "nginx") {
    const text = lines.join("\n");
    const open = (text.match(/{/g) ?? []).length;
    const close = (text.match(/}/g) ?? []).length;
    if (open !== close) return `unbalanced braces: ${open} "{" and ${close} "}"`;
  }
  return null;
}

// ── Running a checklist ─────────────────────────────────────────────────────

export function runConfigChecks(spec: ConfigSpec, code: string): ConfigRun {
  let docs: unknown[] = [];
  const lines = normalizeText(code, spec.format);

  if (spec.format === "yaml") {
    const parsed = parseAllDocuments(code, { version: "1.2" });
    const list = Array.isArray(parsed) ? parsed : [];
    const error = list.flatMap((d) => d.errors)[0];
    if (error) return { ok: false, error: error.message.split("\n")[0].replace(/:$/, ""), line: error.linePos?.[0].line ?? null };
    // A key that is a map or list means a stray "{{ … }}" or bad indentation; toJS() would stringify it.
    for (const d of list)
      if (isMap(d.contents) && d.contents.items.some((p) => !isScalar(p.key))) return { ok: false, error: "a key must be plain text", line: null };
    docs = list.map((d) => d.toJS() as unknown).filter((d) => d !== null);
  } else {
    const error = textError(lines, spec.format);
    if (error) return { ok: false, error, line: null };
  }

  const results = spec.checks.map((c) => ({
    id: c.id,
    label: c.label,
    ok: c.rules.every((r) => ("path" in r ? checkPath(r, docs) : checkText(r, lines))),
  }));
  return { ok: true, results, output: results.map((r) => `[${r.ok ? "x" : " "}] ${r.id}`).join("\n"), passed: results.every((r) => r.ok) };
}

/** What a fully correct file prints: the `expectedOutput` of a config practice. */
export const passingOutput = (checks: Pick<ConfigCheck, "id">[]) => checks.map((c) => `[x] ${c.id}`).join("\n");

/** Problems with an authored config practice; used by scripts/verify-config-practice.ts and the tests. */
export function checkConfigPractice(setup: string, solution: string, starter: string, expectedOutput: string): string[] {
  const spec = parseSpec(setup);
  if (!spec) return ["the checklist (setup) is not valid"];
  const problems: string[] = [];
  if (new Set(spec.checks.map((c) => c.id)).size !== spec.checks.length) problems.push("duplicate check ids");
  if (expectedOutput !== passingOutput(spec.checks)) problems.push("expectedOutput doesn't list every check as passed");
  const solved = runConfigChecks(spec, solution);
  if (!solved.ok) problems.push(`the solution doesn't parse: ${solved.error} (line ${solved.line ?? "?"})`);
  else for (const r of solved.results) if (!r.ok) problems.push(`the solution fails "${r.id}"`);
  const start = runConfigChecks(spec, starter);
  if (start.ok && start.passed) problems.push("the starter already passes");
  return problems;
}
