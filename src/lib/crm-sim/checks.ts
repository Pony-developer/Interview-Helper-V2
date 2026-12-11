/**
 * Grading of CRM practices. A practice has a checklist (CrmSpec, JSON in the slide's `setup`): learners
 * see the labels, and the "output" the server grades is one line per check ("[x] id" or "[ ] id").
 *
 * Every check starts from a fresh environment: the seed commands, then the learner's work, then the
 * check's own `run` commands (the last one may be expected to fail), and finally its rules.
 */
import type { Localized } from "@content/course-modules/types";
import { runFetch, fetchText } from "./fetchxml";
import type { RequiredLevel } from "./metadata";
import { isRef, type Org, type Rec } from "./org";
import { CrmSession, splitCommands, type Entry, type Grid } from "./session";

/**
 * What the learner writes:
 *   app     commands, mostly by clicking in the emulator
 *   webapi  Web API requests
 *   fetch   one FetchXML query
 *   form    a form script (JavaScript web resource)
 *   plugin  plug-ins (JavaScript with the names of the C# SDK)
 */
export type CrmMode = "app" | "webapi" | "fetch" | "form" | "plugin";

/** Column → what it shows: an exact value (raw or formatted), null for empty, or "/regex/". */
type Values = Record<string, string | number | boolean | null>;

export type CrmRule =
  /** Records of a table that match `where`: at least one, or exactly `count`. */
  | { record: string; where?: Values; count?: number }
  /** A field of the open form. */
  | { field: string; value?: string | null; visible?: boolean; disabled?: boolean; required?: RequiredLevel; note?: string | null; options?: string[] }
  /** A tab, or a section written as TAB/SECTION. */
  | { area: string; visible: boolean }
  /** A form notification: its text matches, or (null) there is none. */
  | { notification: string | null; level?: "ERROR" | "WARNING" | "INFO" }
  /** A dialog or an alert matches. */
  | { dialog: string | null }
  /** The last command failed with a matching message. */
  | { error: string }
  /** The last command worked. */
  | { ok: true }
  /** The text of the last command's result matches. */
  | { output: string }
  /** The status of the last Web API response. */
  | { status: number }
  /** The rows of the last query. */
  | { rows: string[][]; ordered?: boolean }
  /** The learner's text matches a regular expression; `not`: doesn't. */
  | { code: string; not?: boolean }
  /** A plug-in step with these settings is registered. */
  | { step: { plugin?: string; message?: string; table?: string; stage?: number; mode?: string; filter?: string[]; preImage?: string[]; postImage?: string[] } }
  /** A column exists. */
  | { column: string; type?: string; required?: RequiredLevel; options?: string[]; target?: string }
  /** The plug-in trace log has (or, with `not`, doesn't have) a matching line. */
  | { trace: string; not?: boolean };

export type CrmCheck = {
  id: string;
  label: Localized;
  /** Commands to run after the learner's work. */
  run?: string[];
  rules: CrmRule[];
};

export type CrmSpec = {
  mode: CrmMode;
  /** Commands that prepare the environment. */
  seed?: string;
  /** Plug-in code the environment already has. */
  plugins?: string;
  /** Form script the environment already has. */
  script?: string;
  /** Commands that run right after the learner's script or plug-in is loaded: usually they register its steps. */
  register?: string[];
  /** Commands that show the learner's script or plug-in at work after "Run". */
  demo?: string[];
  checks: CrmCheck[];
};

export type CrmRun =
  | { ok: true; results: { id: string; ok: boolean }[]; output: string; passed: boolean }
  /** The learner's code doesn't compile or a query can't be read. */
  | { ok: false; error: string };

export function parseCrmSpec(setup: string): CrmSpec | null {
  try {
    const s = JSON.parse(setup) as CrmSpec;
    if (!["app", "webapi", "fetch", "form", "plugin"].includes(s.mode) || !Array.isArray(s.checks) || !s.checks.length) return null;
    for (const c of s.checks) if (typeof c.id !== "string" || !c.label?.en || !c.label.uk || !Array.isArray(c.rules) || !c.rules.length) return null;
    return s;
  } catch {
    return null;
  }
}

/** What a fully correct answer prints: the `expectedOutput` of a CRM practice. */
export const passingCrmOutput = (checks: Pick<CrmCheck, "id">[]) => checks.map((c) => `[x] ${c.id}`).join("\n");

/** The environment a practice starts from. */
export async function prepareSession(spec: CrmSpec): Promise<CrmSession> {
  const session = new CrmSession();
  if (spec.plugins) session.loadPlugins(spec.plugins);
  if (spec.script) session.loadScript(spec.script);
  for (const e of await session.runAll(spec.seed ?? "")) if (e.error) throw new Error(`seed: ${e.command}: ${e.text}`);
  session.entries = [];
  session.org.events = [];
  session.org.traces = [];
  return session;
}

/** Puts the learner's work into a prepared session. Throws when code doesn't compile. */
export async function applyWork(session: CrmSession, spec: CrmSpec, code: string): Promise<Entry[]> {
  if (spec.mode === "form") session.loadScript(code);
  else if (spec.mode === "plugin") session.loadPlugins(code);
  if (spec.mode === "form" || spec.mode === "plugin") {
    for (const c of spec.register ?? []) {
      const e = await session.run(c);
      if (e.error) throw new Error(e.text);
    }
    session.entries = [];
    return [];
  }
  if (spec.mode === "fetch") return [await session.run(`FETCH ${code.trim()}`)];
  return session.runAll(code);
}

// ── Rules ───────────────────────────────────────────────────────────────────

const regex = (source: string) => new RegExp(source, "is");
const asRegex = (text: string) => (/^\/[\s\S]+\/$/.test(text) ? regex(text.slice(1, -1)) : null);

function valueMatches(wanted: string | number | boolean | null, raw: unknown, shown: string): boolean {
  if (wanted === null) return raw === null || raw === undefined || raw === "";
  if (raw === null || raw === undefined) return false;
  if (typeof wanted === "string") {
    const re = asRegex(wanted);
    if (re) return re.test(shown);
    return shown === wanted || raw === wanted || (isRef(raw) && raw.id === wanted) || (typeof raw === "string" && raw.replace(/T00:00:00Z$/, "") === wanted);
  }
  return raw === wanted;
}

function recordsMatching(org: Org, tableName: string, where: Values): Rec[] {
  // The table or a column may be the learner's job to create.
  const table = org.findTable(tableName);
  if (!table || Object.keys(where).some((c) => !table.columns[c])) return [];
  return [...org.rows(table.name).values()].filter((r) => Object.entries(where).every(([c, v]) => valueMatches(v, r[c], org.display(table.columns[c], r[c]))));
}

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const sameSet = (a: string[], b: string[]) => sameList([...a].sort(), [...b].sort());

function sameRows(grid: Grid | null, rows: string[][], ordered: boolean) {
  if (!grid) return false;
  const lines = (list: string[][]) => list.map((r) => r.join("\u0001"));
  return ordered ? sameList(lines(grid.rows), lines(rows)) : sameSet(lines(grid.rows), lines(rows));
}

function ruleHolds(rule: CrmRule, session: CrmSession, last: Entry | null, code: string): boolean {
  const { org } = session;
  const form = session.screen.kind === "form" ? session.screen.form : null;

  if ("record" in rule) {
    const n = recordsMatching(org, rule.record, rule.where ?? {}).length;
    return rule.count === undefined ? n > 0 : n === rule.count;
  }
  if ("field" in rule) {
    const column = form?.table.columns[rule.field];
    if (!form || !column) return false;
    const notes = [...form.control(rule.field).notes.values()].join(" ");
    return (
      (rule.value === undefined || valueMatches(rule.value, form.values[rule.field], org.display(column, form.values[rule.field]))) &&
      (rule.visible === undefined || form.visible(rule.field) === rule.visible) &&
      (rule.disabled === undefined || form.disabled(rule.field) === rule.disabled) &&
      (rule.required === undefined || form.requiredLevel(rule.field) === rule.required) &&
      (rule.note === undefined || (rule.note === null ? notes === "" : regex(rule.note).test(notes))) &&
      (rule.options === undefined || sameSet(column.type === "lookup" ? form.lookupChoices(column).map((c) => c.name) : form.options(column).map((o) => o.label), rule.options))
    );
  }
  if ("area" in rule) {
    if (!form) return false;
    const [tab, section] = rule.area.split("/");
    const visible = !form.hiddenTabs.has(tab) && (!section || !form.hiddenSections.has(rule.area));
    return visible === rule.visible;
  }
  if ("notification" in rule) {
    const notes = [...(form?.notes.values() ?? [])];
    if (rule.notification === null) return form !== null && notes.length === 0;
    return notes.some((n) => regex(rule.notification!).test(n.text) && (!rule.level || n.level === rule.level));
  }
  if ("dialog" in rule) return rule.dialog === null ? session.dialogs.length === 0 : session.dialogs.some((d) => regex(rule.dialog!).test(`${d.title}: ${d.text}`));
  if ("error" in rule) return Boolean(last?.error) && regex(rule.error).test(last!.text);
  if ("ok" in rule) return last !== null && !last.error;
  if ("output" in rule) return last !== null && regex(rule.output).test(last.text);
  if ("status" in rule) return session.lastResponse?.status === rule.status;
  if ("rows" in rule) return sameRows(session.lastGrid, rule.rows, Boolean(rule.ordered));
  if ("code" in rule) {
    const text = code.replace(/^\s*(\/\/|#).*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/<!--[\s\S]*?-->/g, "");
    return regex(rule.code).test(text) !== Boolean(rule.not);
  }
  if ("step" in rule) {
    const s = rule.step;
    return org.steps.some(
      (x) =>
        (s.plugin === undefined || x.plugin === s.plugin) &&
        (s.message === undefined || x.message === s.message) &&
        (s.table === undefined || x.table === s.table) &&
        (s.stage === undefined || x.stage === s.stage) &&
        (s.mode === undefined || x.mode === s.mode) &&
        (s.filter === undefined || sameSet(x.filter, s.filter)) &&
        (s.preImage === undefined || (x.preImage !== null && s.preImage.every((c) => !x.preImage!.length || x.preImage!.includes(c)))) &&
        (s.postImage === undefined || (x.postImage !== null && s.postImage.every((c) => !x.postImage!.length || x.postImage!.includes(c)))),
    );
  }
  if ("column" in rule) {
    const [t, c] = rule.column.split(".");
    const column = org.findTable(t)?.columns[c];
    return Boolean(
      column &&
        (rule.type === undefined || column.type === rule.type) &&
        (rule.required === undefined || (column.required ?? "none") === rule.required) &&
        (rule.options === undefined || sameList(column.options?.map((o) => o.label) ?? [], rule.options)) &&
        (rule.target === undefined || column.targets?.includes(rule.target)),
    );
  }
  const traced = org.traces.some((t) => regex(rule.trace).test(`${t.plugin} ${t.message} ${t.stage} depth ${t.depth}\n${t.text}\n${t.error ?? ""}`));
  return traced !== Boolean(rule.not);
}

const errorText = (e: unknown) => (e instanceof Error ? `${e.name === "CrmError" || e.name === "Error" ? "" : `${e.name}: `}${e.message}` : String(e));

/** Runs the checklist of a practice against the learner's work. */
export async function runCrmChecks(spec: CrmSpec, code: string): Promise<CrmRun> {
  const build = async () => {
    const session = await prepareSession(spec);
    return { session, entries: await applyWork(session, spec, code) };
  };
  let shared: Awaited<ReturnType<typeof build>>;
  try {
    shared = await build();
  } catch (e) {
    return { ok: false, error: errorText(e) };
  }
  if (spec.mode === "fetch" && shared.entries[0]?.error) return { ok: false, error: shared.entries[0].text };

  const results: { id: string; ok: boolean }[] = [];
  for (const check of spec.checks) {
    const { session, entries } = check.run ? await build() : shared;
    let last: Entry | null = entries[entries.length - 1] ?? null;
    let broken = false;
    if (check.run) {
      const commands = check.run.flatMap(splitCommands);
      for (const [i, c] of commands.entries()) {
        last = await session.run(c);
        // Only the last command may fail: the others prepare it.
        if (last.error && i < commands.length - 1) broken = true;
      }
    }
    results.push({ id: check.id, ok: !broken && check.rules.every((r) => ruleHolds(r, session, last, code)) });
  }
  return { ok: true, results, output: results.map((r) => `[${r.ok ? "x" : " "}] ${r.id}`).join("\n"), passed: results.every((r) => r.ok) };
}

/** The rows a FetchXML query returns in the starting environment: used to write the checklist of a practice. */
export function fetchRows(org: Org, xml: string): string[][] {
  return fetchText(org, runFetch(org, xml));
}
