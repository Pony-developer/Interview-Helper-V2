/**
 * One person working in the simulated CRM: the app's screens, the developer console and the loaded
 * scripts. Everything that happens is a text command, so a session can be saved and replayed.
 */
import { fetchText, runFetch, type FetchResult } from "./fetchxml";
import { FormSession, type FormHost, type Handler, type HandlerEvent, type Level } from "./form";
import type { Column, ColumnType, RequiredLevel, Table } from "./metadata";
import { API, STATUS_TEXT, webApi, type HttpResponse } from "./odata";
import { CrmError, DEPTHS, fail, isRef, PRIVILEGES, STAGE_NAMES, type BusinessRule, type Depth, type EventEntry, type Org, type Privilege, type Rec, type RuleAction, type Stage, type Step, type TraceEntry } from "./org";
import { enablePlugins, HIDDEN, loadPlugins } from "./sdk";
import { newOrg } from "./seed";

export type Grid = { columns: string[]; rows: string[][] };
export type Entry = { command: string; error: boolean; text: string; grid?: Grid };

// ── Reading commands ────────────────────────────────────────────────────────

const VERBS = [
  "view", "open", "new", "set", "clear", "save", "delete", "deactivate", "activate", "assign", "share", "unshare", "qualify", "win", "lose", "resolve", "runas", "answer",
  "GET", "POST", "PATCH", "PUT", "DELETE", "FETCH",
  "table", "column", "key", "relationship", "rule", "handler", "step", "role", "team", "secure", "allow", "access", "help", "steps", "plugins", "roles", "columns", "traces",
];
const STARTS = new RegExp(`^(${VERBS.join("|")})(\\s|$)`);

/** Splits a script into commands: one per line; a line that doesn't start with a verb continues the one above. */
export function splitCommands(script: string): string[] {
  const out: string[] = [];
  for (const raw of script.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim() || /^\s*#/.test(line) || /^\s*\/\//.test(line)) continue;
    if (STARTS.test(line) || !out.length) out.push(line);
    else out[out.length - 1] += `\n${line}`;
  }
  return out;
}

/** Words of a command; quotes keep spaces together. */
export function words(line: string): string[] {
  const out: string[] = [];
  const re = /"((?:[^"\\]|\\.)*)"|(\S+)/g;
  for (const m of line.matchAll(re)) out.push(m[1] !== undefined ? m[1].replace(/\\(["\\])/g, "$1") : m[2]);
  return out;
}

/** Quotes a word for a command when it needs quotes. */
export const quote = (s: string) => (/^[\w.+:@/-]+$/.test(s) ? s : `"${s.replace(/(["\\])/g, "\\$1")}"`);

const HELP = `The app
  view <table> ["View name"]        open a view
  open <table> "<name or id>"       open a record
  new <table>                       a form for a new record
  set <column> <value> · clear <column> · save
  delete · deactivate · activate · assign "<user or team>"
  share "<user or team>" <rights> · unshare "<user or team>"
  qualify · win · lose ["reason"] · resolve "<text>"
  runas "<user>"                    act as another user
Data
  GET accounts?$select=name         Web API: GET, POST, PATCH, PUT, DELETE (JSON body after the URL)
  FETCH <fetch>…</fetch>            run FetchXML
Customize
  table add new_project "Project" "Projects"
  column add <table> <name> <type> "Label" [options or target table]
  column require <table> <column> none|recommended|required
  key add <table> <column>          alternate key
  relationship set <name> cascade|remove-link|restrict
  rule add <table> "Name" [scope table] when <column> <eq|ne|gt|lt|null|not-null> [value] then <action>, <action>
  handler add <table> onload|onsave <function> · handler add <table> onchange <column> <function>
  step add <plugin> <message> of <table> <stage> [async] [filter a,b] [preimage a,b] [postimage a,b] [order n]
  step remove <plugin or number>
Security
  role add "Name" · role set "Role" <table> <privileges|*> none|user|bu|deep|org
  role assign "Role" "User" · role unassign "Role" "User"
  team add "Name" "Business unit" · team member "Team" "User"
  secure <table>.<column> · allow "User" <table>.<column> read,update
  access "User" <table> "Record"
Look around
  columns <table> · steps · plugins · roles · traces`;

const STAGES: Record<string, Stage> = { prevalidation: 10, "pre-validation": 10, "10": 10, preoperation: 20, "pre-operation": 20, "20": 20, postoperation: 40, "post-operation": 40, "40": 40 };
const TYPES: ColumnType[] = ["text", "memo", "int", "decimal", "money", "bool", "datetime", "choice", "lookup"];

export type ScriptLog = { level: "log" | "error"; text: string };
export type Dialog = { title: string; text: string };

type Screen = { kind: "home" } | { kind: "view"; table: string; view: string } | { kind: "form"; form: FormSession };

export class CrmSession {
  readonly org: Org = newOrg();
  screen: Screen = { kind: "home" };
  entries: Entry[] = [];
  dialogs: Dialog[] = [];
  globalNotes = new Map<string, string>();
  console: ScriptLog[] = [];
  handlers: Handler[] = [];
  lastResponse: HttpResponse | null = null;
  lastGrid: Grid | null = null;
  private confirmAnswer = true;
  private waiting: Promise<unknown>[] = [];
  private lookupScript: ((path: string) => unknown) | null = null;
  private notes = 0;

  constructor() {
    enablePlugins(this.org);
  }

  // ── Scripts ──────────────────────────────────────────────────────────────

  /** Loads a form script (a JavaScript web resource). Throws when it doesn't compile. */
  loadScript(code: string) {
    const page: Record<string, unknown> = {};
    const names = ["window", "Xrm", "console", "alert", "parent", "top", "document", ...HIDDEN];
    const show = (args: unknown[]) => args.map((a) => (typeof a === "string" ? a : a instanceof Error ? `${a.name}: ${a.message}` : (JSON.stringify(a) ?? String(a)))).join(" ");
    const log =
      (level: ScriptLog["level"]) =>
      (...args: unknown[]) =>
        this.say(level, show(args));
    const consoleLike = { log: log("log"), info: log("log"), warn: log("log"), debug: log("log"), error: log("error") };
    const document = new Proxy({}, { get: () => fail("A form script must not touch the DOM: document isn't supported. Use formContext.") });
    const values = [page, this.xrm(), consoleLike, (text: unknown) => void this.dialogs.push({ title: "Alert", text: String(text) }), page, page, document];
    const run = new Function(...names, `${code}\n;return function (__path) { try { return eval(__path); } catch (e) { return undefined; } };`) as (...args: unknown[]) => (path: string) => unknown;
    const inside = run(...values, ...HIDDEN.map(() => undefined));
    const onPage = (path: string) => path.split(".").reduce<unknown>((at, key) => (at === null || at === undefined ? undefined : (at as Record<string, unknown>)[key]), page);
    this.lookupScript = (path) => inside(path) ?? onPage(path.replace(/^window\./, ""));
  }

  loadPlugins(code: string) {
    loadPlugins(this.org, code);
  }

  private say(level: ScriptLog["level"], text: string) {
    this.console.push({ level, text });
    if (this.console.length > 200) this.console.shift();
  }

  private scriptError(where: string, error: unknown) {
    const message = error instanceof Error ? error.message : typeof error === "object" && error && "message" in error ? String(error.message) : String(error);
    this.say("error", `${where}: ${message}`);
    this.dialogs.push({ title: "Script Error", text: `${where}: ${message}` });
  }

  private host: FormHost = {
    handlers: this.handlers,
    script: (path) => {
      if (!/^[\w$]+(\.[\w$]+)*$/.test(path)) return undefined;
      const fn = this.lookupScript?.(path);
      if (typeof fn !== "function") return undefined;
      const owner = path.includes(".") ? this.lookupScript?.(path.slice(0, path.lastIndexOf("."))) : undefined;
      return (context) => (fn as (c: unknown) => unknown).call(owner, context);
    },
    scriptError: (where, error) => this.scriptError(where, error),
    pending: (p) => void this.waiting.push(p),
    close: () => {
      if (this.screen.kind === "form") this.screen = this.listOf(this.screen.form.table);
    },
  };

  /** The Xrm object of the Client API. */
  private xrm() {
    const later = <T>(work: () => T): Promise<T> => {
      const p = Promise.resolve().then(() => {
        try {
          return work();
        } catch (e) {
          throw e instanceof CrmError ? { errorCode: Number.parseInt(e.code, 16), message: e.message } : e;
        }
      });
      this.waiting.push(p.catch(() => {}));
      return p;
    };
    const call = (method: string, url: string, body?: unknown) => {
      const r = webApi(this.org, { method, url, headers: { Prefer: 'odata.include-annotations="*"' }, body: body === undefined ? null : JSON.stringify(body) });
      if (r.status >= 400) throw new CrmError((r.body as { error: { message: string } }).error.message, r.status);
      return r;
    };
    const path = (table: string, id?: string) => `${this.org.table(table).set}${id ? `(${id.replace(/[{}]/g, "")})` : ""}`;
    const idOf = (r: HttpResponse) => /\(([^)]+)\)$/.exec(r.headers["OData-EntityId"] ?? "")?.[1] ?? "";
    const WebApi = {
      retrieveRecord: (table: string, id: string, query = "") => later(() => call("GET", path(table, id) + query).body),
      retrieveMultipleRecords: (table: string, query = "") => later(() => ({ entities: (call("GET", path(table) + query).body as { value: unknown[] }).value, nextLink: undefined })),
      createRecord: (table: string, data: unknown) => later(() => ({ entityType: table, id: idOf(call("POST", path(table), data)) })),
      updateRecord: (table: string, id: string, data: unknown) =>
        later(() => {
          call("PATCH", path(table, id), data);
          return { entityType: table, id };
        }),
      deleteRecord: (table: string, id: string) =>
        later(() => {
          call("DELETE", path(table, id));
          return { entityType: table, id };
        }),
    };
    const roles = () => [...(this.org.userRoles.get(this.org.userId) ?? [])].map((name) => ({ id: name, name }));
    const collection = <T extends { id: string; name: string }>(items: T[]) => ({ forEach: (fn: (x: T) => void) => items.forEach(fn), get: () => items, getLength: () => items.length });
    return {
      WebApi: { ...WebApi, online: WebApi },
      Navigation: {
        openAlertDialog: (s: { text: string; title?: string }) => later(() => void this.dialogs.push({ title: s.title ?? "Alert", text: s.text })),
        openConfirmDialog: (s: { text: string; title?: string }) =>
          later(() => {
            this.dialogs.push({ title: s.title ?? "Confirm", text: `${s.text} → ${this.confirmAnswer ? "OK" : "Cancel"}` });
            return { confirmed: this.confirmAnswer };
          }),
        openErrorDialog: (s: { message: string }) => later(() => void this.dialogs.push({ title: "Error", text: s.message })),
        openForm: (o: { entityName: string; entityId?: string }) => later(() => this.openForm(this.org.table(o.entityName), o.entityId ? String(this.org.lookup(this.org.table(o.entityName), o.entityId)[this.org.table(o.entityName).id]) : null)),
        navigateTo: (o: { entityName?: string; entityId?: string; pageType?: string }) => later(() => (o.entityName ? (o.pageType === "entitylist" ? void (this.screen = this.listOf(this.org.table(o.entityName))) : this.openForm(this.org.table(o.entityName), o.entityId ?? null)) : undefined)),
      },
      Utility: {
        getGlobalContext: () => ({
          getClientUrl: () => "https://assay.crm4.dynamics.example",
          getVersion: () => "9.2",
          userSettings: { userId: `{${this.org.userId.toUpperCase()}}`, userName: this.org.userName(this.org.userId), roles: collection(roles()), languageId: 1033 },
          organizationSettings: { uniqueName: "assay", languageId: 1033 },
        }),
        showProgressIndicator: () => {},
        closeProgressIndicator: () => {},
        refreshParentGrid: () => {},
      },
      App: {
        addGlobalNotification: (n: { message: string }) =>
          later(() => {
            const id = `note-${++this.notes}`;
            this.globalNotes.set(id, n.message);
            return id;
          }),
        clearGlobalNotification: (id: string) => later(() => void this.globalNotes.delete(id)),
      },
    };
  }

  /** Waits until scripts stop working: promises, then the handlers they lead to. */
  private async settle() {
    for (let round = 0; this.waiting.length && round < 50; round++) {
      const batch = this.waiting.splice(0);
      await Promise.allSettled(batch);
      for (let i = 0; i < 8; i++) await Promise.resolve();
    }
  }

  // ── Commands ─────────────────────────────────────────────────────────────

  async run(command: string): Promise<Entry> {
    this.dialogs = [];
    let entry: Entry;
    try {
      const r = this.execute(command);
      await this.settle();
      entry = typeof r === "string" ? { command, error: false, text: r } : { command, ...r };
    } catch (e) {
      await this.settle();
      if (!(e instanceof CrmError)) console.error(e);
      const text = e instanceof Error ? e.message : String(e);
      entry = { command, error: true, text };
    }
    // A form never outlives its record or the user's right to read it.
    if (this.screen.kind === "form" && this.screen.form.id) {
      const { table, id } = this.screen.form;
      const rec = this.org.find(table.name, id!);
      if (!rec || !this.org.can(this.org.userId, "read", table, rec)) this.screen = { kind: "home" };
    }
    this.entries.push(entry);
    return entry;
  }

  async runAll(script: string): Promise<Entry[]> {
    const out: Entry[] = [];
    for (const c of splitCommands(script)) out.push(await this.run(c));
    return out;
  }

  private get form(): FormSession {
    return this.screen.kind === "form" ? this.screen.form : fail("No record is open. Open one first: open <table> \"<name>\".");
  }

  /** The open, already saved record. */
  private record(...tables: string[]): { table: Table; id: string; form: FormSession } {
    const { form } = this;
    if (tables.length && !tables.includes(form.table.name)) fail(`This works on ${tables.join(" or ")} records, and the open one is a ${form.table.label.toLowerCase()}.`);
    return { table: form.table, id: form.id ?? fail("Save the record first."), form };
  }

  private listOf(table: Table): Screen {
    return { kind: "view", table: table.name, view: table.views[0].name };
  }

  private openForm(table: Table, id: string | null) {
    const form = new FormSession(this.org, table, id, this.host);
    this.screen = { kind: "form", form };
    form.load();
  }

  /** Keeps the form on screen after the server changed the record. */
  private refresh(form: FormSession) {
    if (form.id && this.org.find(form.table.name, form.id)) form.reload();
  }

  private principal(text: string): string {
    for (const t of ["systemuser", "team"]) {
      const table = this.org.table(t);
      try {
        return String(this.org.lookup(table, text)[table.id]);
      } catch {
        /* try the next table */
      }
    }
    return fail(`No user or team named "${text}".`);
  }

  private user(text: string): string {
    return String(this.org.lookup(this.org.table("systemuser"), text).systemuserid);
  }

  private admin() {
    if (!this.org.isAdmin(this.org.userId)) fail("Only a system administrator or customizer can do this. Switch back with: runas \"Nina Savchuk\".", 403);
  }

  private execute(command: string): string | Omit<Entry, "command"> {
    const [verb] = command.trim().split(/\s+/, 1);
    if (["GET", "POST", "PATCH", "PUT", "DELETE"].includes(verb)) return this.http(command.trim());
    if (verb === "FETCH") return this.fetch(command.trim().slice(5));
    const [, ...args] = words(command);
    const arg = (i: number, what: string) => args[i] ?? fail(`"${verb}" needs ${what}. Type help for the list of commands.`);
    const { org } = this;

    switch (verb) {
      case "help":
        return HELP;

      case "view": {
        const table = org.table(arg(0, "a table"));
        const view = args[1] ? (table.views.find((v) => v.name.toLowerCase() === args[1].toLowerCase()) ?? fail(`No view "${args[1]}". Views: ${table.views.map((v) => v.name).join(", ")}.`)) : table.views[0];
        if (!org.hasAny(org.userId, "read", table)) fail(`${org.userName(org.userId)} has no read privilege on ${table.plural}.`, 403);
        this.screen = { kind: "view", table: table.name, view: view.name };
        const grid = this.viewRows(table, view.name);
        return { error: false, text: `${view.name}: ${grid.rows.length} ${grid.rows.length === 1 ? "record" : "records"}` };
      }
      case "open": {
        const table = org.table(arg(0, "a table and a name"));
        const rec = org.lookup(table, arg(1, "the name of the record"));
        this.openForm(table, String(rec[table.id]));
        return `Opened ${table.label.toLowerCase()} "${org.recordName(table, rec)}"`;
      }
      case "new": {
        const table = org.table(arg(0, "a table"));
        if (table.system) fail(`${table.plural} are read-only in this simulator.`);
        this.openForm(table, null);
        return `New ${table.label.toLowerCase()}`;
      }
      case "set": {
        const { form } = this;
        const column = org.column(form.table, arg(0, "a column and a value"));
        if (args.length < 2) fail("set needs a value. To empty a column, use clear.");
        form.setField(column.name, args.slice(1).join(" "));
        return `${column.label} = ${org.display(column, form.values[column.name])}`;
      }
      case "clear": {
        const { form } = this;
        const column = org.column(form.table, arg(0, "a column"));
        form.setField(column.name, null);
        return `${column.label} is empty`;
      }
      case "save": {
        const { form } = this;
        const r = form.save();
        if (!r.ok) {
          this.dialogs.push({ title: "The record can't be saved", text: r.message });
          fail(r.message);
        }
        return `Saved ${form.table.label.toLowerCase()} "${form.title}"`;
      }
      case "delete": {
        const { table, id, form } = this.record();
        const { title } = form;
        this.server(() => org.delete(table.name, id));
        this.screen = this.listOf(table);
        return `Deleted ${table.label.toLowerCase()} "${title}"`;
      }
      case "activate":
      case "deactivate": {
        const { table, id, form } = this.record();
        if (["opportunity", "incident", "lead", "task"].includes(table.name) && verb === "deactivate" && table.name !== "lead" && table.name !== "task")
          fail(`Close ${table.plural.toLowerCase()} with ${table.name === "incident" ? "resolve" : "win or lose"}.`);
        const state = verb === "activate" ? 0 : table.name === "lead" ? 2 : 1;
        const reasons = table.columns.statuscode.options!.filter((o) => o.state === state);
        const reason = args[0] ? (reasons.find((o) => o.label.toLowerCase() === args[0].toLowerCase()) ?? fail(`No status reason "${args[0]}". Choose: ${reasons.map((o) => o.label).join(", ")}.`)) : reasons[0];
        this.server(() => org.update(table.name, id, { statecode: state, statuscode: reason.value }));
        this.refresh(form);
        return `${table.label} "${form.title}" is now ${org.display(table.columns.statecode, state)} (${reason.label})`;
      }
      case "assign": {
        const { table, id, form } = this.record();
        const to = this.principal(arg(0, "a user or a team"));
        const ownerTable = org.find("systemuser", to) ? "systemuser" : "team";
        this.server(() => org.update(table.name, id, { ownerid: { table: ownerTable, id: to } }));
        const rec = org.find(table.name, id)!;
        if (org.can(org.userId, "read", table, rec)) this.refresh(form);
        return `"${org.recordName(table, rec)}" now belongs to ${args[0]}`;
      }
      case "share":
      case "unshare": {
        const { table, id, form } = this.record();
        const to = this.principal(arg(0, "a user or a team"));
        const rights = verb === "unshare" ? [] : this.privileges(args.slice(1).join(",") || "read");
        org.share(table.name, id, to, rights);
        return verb === "unshare" ? `"${form.title}" is no longer shared with ${args[0]}` : `"${form.title}" is shared with ${args[0]}: ${rights.join(", ")}`;
      }
      case "qualify": {
        const { id } = this.record("lead");
        const made = this.server(() => org.qualify(id));
        this.openForm(org.table("opportunity"), made.opportunity);
        return `The lead is qualified: an account, a contact and an opportunity were created`;
      }
      case "win":
      case "lose": {
        const { table, id, form } = this.record("opportunity");
        const won = verb === "win";
        const reason = !won && args[0] ? (table.columns.statuscode.options!.find((o) => o.state === 2 && o.label.toLowerCase() === args[0].toLowerCase()) ?? fail("Choose Canceled or Out-Sold.")).value : won ? 3 : 4;
        this.server(() => org.close(won ? "Win" : "Lose", id, { statecode: won ? 1 : 2, statuscode: reason, actualvalue: won ? (form.saved.estimatedvalue ?? null) : 0, actualclosedate: `${org.now().slice(0, 10)}T00:00:00Z` }));
        this.refresh(form);
        return `Opportunity "${form.title}" is closed as ${won ? "won" : "lost"}`;
      }
      case "resolve": {
        const { id, form } = this.record("incident");
        this.server(() => org.close("Close", id, { statecode: 1, statuscode: 5, resolution: arg(0, "a resolution") }));
        this.refresh(form);
        return `Case "${form.title}" is resolved`;
      }
      case "runas": {
        const id = this.user(arg(0, "a user"));
        org.userId = id;
        this.screen = this.screen.kind === "view" && org.hasAny(id, "read", org.table(this.screen.table)) ? this.screen : { kind: "home" };
        return `You are now ${org.userName(id)} (${[...(org.userRoles.get(id) ?? [])].join(", ") || "no roles"})`;
      }
      case "answer": {
        this.confirmAnswer = !/^(no|cancel)$/i.test(arg(0, "yes or no"));
        return `Confirmation dialogs will be answered with ${this.confirmAnswer ? "OK" : "Cancel"}`;
      }

      case "table":
        return this.tableCommand(args);
      case "column":
        return this.columnCommand(args);
      case "key": {
        this.admin();
        if (args[0] !== "add") fail("Write: key add <table> <column>.");
        const table = org.table(arg(1, "a table"));
        const columns = arg(2, "a column").split(",").map((c) => org.column(table, c.trim()).name);
        const seen = new Set<string>();
        for (const r of org.rows(table.name).values()) {
          if (columns.some((c) => (r[c] ?? null) === null)) continue;
          const k = JSON.stringify(columns.map((c) => r[c]));
          if (seen.has(k)) fail(`The key can't be activated: ${table.plural} already have duplicate values in ${columns.join(", ")}.`);
          seen.add(k);
        }
        org.keys.set(table.name, [...(org.keys.get(table.name) ?? []), columns]);
        return `Alternate key on ${table.name}: ${columns.join(", ")}`;
      }
      case "relationship": {
        this.admin();
        const rel = org.relationships.find((r) => r.name === args[1]) ?? fail(`No relationship "${args[1] ?? ""}". There are: ${org.relationships.map((r) => r.name).join(", ")}.`);
        const onDelete = args[2];
        if (args[0] !== "set" || (onDelete !== "cascade" && onDelete !== "remove-link" && onDelete !== "restrict")) return fail("Write: relationship set <name> cascade|remove-link|restrict.");
        rel.onDelete = onDelete;
        return `${rel.name}: deleting a ${rel.parent} will ${onDelete === "cascade" ? `delete its ${rel.child} records` : onDelete === "restrict" ? `be refused while it has ${rel.child} records` : `empty the lookup of its ${rel.child} records`}`;
      }
      case "rule":
        return this.ruleCommand(args);
      case "handler":
        return this.handlerCommand(args);
      case "step":
        return this.stepCommand(args);
      case "steps":
        return org.steps.length ? org.steps.map((s) => `${s.id}. ${describeStep(s)}`).join("\n") : "No steps are registered.";
      case "plugins":
        return org.plugins.size ? [...org.plugins.keys()].join("\n") : "No plug-ins are loaded.";
      case "traces":
        return org.traces.length ? org.traces.map((t) => `${t.error ? "✗" : "✓"} ${t.plugin} · ${t.message} · ${t.stage} · depth ${t.depth}${t.text ? `\n    ${t.text.replace(/\n/g, "\n    ")}` : ""}${t.error ? `\n    ${t.error}` : ""}`).join("\n") : "The plug-in trace log is empty.";

      case "columns": {
        const table = org.table(arg(0, "a table"));
        const grid = this.columnGrid(table);
        return { error: false, text: `${table.label} (${table.name}, Web API: ${table.set})`, grid };
      }
      case "role":
        return this.roleCommand(args);
      case "roles":
        return [...org.roles.values()]
          .map((r) => {
            const who = [...org.userRoles].filter(([, set]) => set.has(r.name)).map(([id]) => org.userName(id));
            return `${r.name}${who.length ? ` — ${who.join(", ")}` : ""}`;
          })
          .join("\n");
      case "team": {
        this.admin();
        if (args[0] === "add") {
          const bu = org.lookup(org.table("businessunit"), arg(2, "a name and a business unit"));
          const id = org.newId("team");
          org.rows("team").set(id, { teamid: id, name: args[1], businessunitid: { table: "businessunit", id: String(bu.businessunitid) } });
          org.teamMembers.set(id, new Set());
          return `Team "${args[1]}" is created`;
        }
        if (args[0] !== "member") fail('Write: team add "Name" "Business unit" or team member "Team" "User".');
        const team = org.lookup(org.table("team"), arg(1, "a team and a user"));
        org.teamMembers.get(String(team.teamid))!.add(this.user(arg(2, "a user")));
        return `${args[2]} is a member of "${args[1]}"`;
      }
      case "secure": {
        this.admin();
        const [table, column] = this.columnPath(arg(0, "a column: account.creditlimit"));
        org.secured.set(`${table.name}.${column.name}`, org.secured.get(`${table.name}.${column.name}`) ?? new Map());
        return `Column security is on for ${table.name}.${column.name}: only administrators see it until you allow others`;
      }
      case "allow": {
        this.admin();
        const id = this.user(arg(0, "a user"));
        const [table, column] = this.columnPath(arg(1, "a column"));
        const profile = org.secured.get(`${table.name}.${column.name}`) ?? fail(`${table.name}.${column.name} isn't secured: run secure first.`);
        const rights = arg(2, "read or read,update").split(",").map((r) => (r === "read" || r === "update" ? r : fail("Use read or update.")));
        profile.set(id, new Set(rights));
        return `${args[0]} may ${rights.join(" and ")} ${table.name}.${column.name}`;
      }
      case "access": {
        const id = this.user(arg(0, "a user, a table and a record"));
        const table = org.table(arg(1, "a table"));
        const rec = org.lookup(table, arg(2, "a record"));
        const rights = PRIVILEGES.filter((p) => org.can(id, p, table, rec));
        return `${args[0]} on ${table.name} "${org.recordName(table, rec)}": ${rights.join(", ") || "no access"}`;
      }
      default:
        return fail(`Unknown command "${verb}". Type help for the list of commands.`);
    }
  }

  /** Runs a server operation from the app: an error opens a dialog, as in the real one. */
  private server<T>(work: () => T): T {
    try {
      return work();
    } catch (e) {
      if (e instanceof CrmError) this.dialogs.push({ title: "Business Process Error", text: e.message });
      throw e;
    }
  }

  private columnPath(text: string): [Table, Column] {
    const [t, c] = text.split(".");
    const table = this.org.table(t);
    return [table, this.org.column(table, c ?? "")];
  }

  private privileges(text: string): Privilege[] {
    if (text === "*" || text === "all") return [...PRIVILEGES];
    return text
      .split(/[,\s]+/)
      .filter(Boolean)
      .map((p) => PRIVILEGES.find((x) => x === p.toLowerCase()) ?? fail(`"${p}" isn't a privilege: ${PRIVILEGES.join(", ")}.`));
  }

  private tableCommand(args: string[]): string {
    this.admin();
    if (args[0] !== "add" || args.length < 3) fail('Write: table add new_project "Project" "Projects".');
    const t = this.org.addTable(args[1], args[2], args[3] ?? `${args[2]}s`);
    for (const role of this.org.roles.values()) if (!role.admin) role.privileges[t.name] ??= {};
    return `Table ${t.name} is created: primary column ${t.primary}, Web API name ${t.set}`;
  }

  private columnCommand(args: string[]): string {
    this.admin();
    const [action, tableName = "", name = "", ...rest] = args;
    const table = this.org.table(tableName);
    if (action === "require") {
      const level = rest[0] as RequiredLevel;
      if (!["none", "recommended", "required"].includes(level)) fail("Write: column require <table> <column> none|recommended|required.");
      const column = this.org.column(table, name);
      column.required = level;
      return `${table.name}.${column.name} is now ${level === "none" ? "optional" : level === "required" ? "business required" : "business recommended"}`;
    }
    if (action !== "add" || rest.length < 2) fail('Write: column add <table> <name> <type> "Label" [options or target table].');
    const type = TYPES.find((t) => t === rest[0]) ?? fail(`"${rest[0]}" isn't a column type: ${TYPES.join(", ")}.`);
    const column: Column = { name: name.toLowerCase(), label: rest[1], type };
    if (type === "choice") {
      const labels = (rest[2] ?? fail('A choice needs its options: "Bronze, Silver, Gold".')).split(",").map((s) => s.trim()).filter(Boolean);
      column.options = labels.map((label, i) => ({ value: 100_000_000 + i, label }));
    }
    if (type === "lookup") column.targets = [this.org.table(rest[2] ?? fail("A lookup needs its target table.")).name];
    this.org.addColumn(table.name, column);
    return `Column ${table.name}.${column.name} (${type}) is created and added to the form`;
  }

  private ruleCommand(args: string[]): string {
    this.admin();
    const USAGE = 'Write: rule add account "Name" when creditlimit gt 100000 then require description, show creditonhold.';
    if (args[0] === "remove") {
      const at = this.org.rules.findIndex((r) => r.name.toLowerCase() === (args[1] ?? "").toLowerCase());
      if (at < 0) fail(`No business rule "${args[1] ?? ""}".`);
      const [gone] = this.org.rules.splice(at, 1);
      return `Business rule "${gone.name}" is removed`;
    }
    const [action, tableName = "", name = "", ...tail] = args;
    if (action !== "add") fail(USAGE);
    const table = this.org.table(tableName);
    let scope: BusinessRule["scope"] = "form";
    if (tail[0] === "scope") {
      if (tail[1] !== "form" && tail[1] !== "table") fail("The scope is form or table.");
      scope = tail[1] as BusinessRule["scope"];
      tail.splice(0, 2);
    }
    const then = tail.indexOf("then");
    if (tail[0] !== "when" || then < 0) fail(USAGE);
    const [columnName = "", op = "", ...value] = tail.slice(1, then);
    const column = this.org.column(table, columnName);
    const ops = ["eq", "ne", "gt", "lt", "null", "not-null"] as const;
    const operator = ops.find((o) => o === op) ?? fail(`"${op}" isn't a condition: ${ops.join(", ")}.`);
    const when: BusinessRule["when"] = { column: column.name, op: operator };
    if (operator !== "null" && operator !== "not-null") {
      when.value = value.join(" ");
      if (!when.value) fail(USAGE);
      this.org.coerce(table, column, when.value, true);
    }
    // A comma ends an action: "show a, require b".
    const actions: RuleAction[] = [];
    let words: string[] = [];
    const flush = () => {
      if (!words.length) return;
      const [type = "", target = "", ...restOf] = words;
      words = [];
      const c = this.org.column(table, target).name;
      if (type === "set") {
        const v = restOf.join(" ");
        this.org.coerce(table, this.org.column(table, c), v, true);
        actions.push({ type, column: c, value: v });
      } else if (type === "error") actions.push({ type, column: c, message: restOf.join(" ") || "The value isn't valid." });
      else if (["show", "hide", "lock", "unlock", "require", "optional"].includes(type)) actions.push({ type: type as "show", column: c });
      else fail(`"${type}" isn't an action: show, hide, lock, unlock, require, optional, set or error.`);
    };
    for (const w of tail.slice(then + 1)) {
      if (w === ",") flush();
      else if (w.endsWith(",") && !w.includes(" ")) {
        words.push(w.slice(0, -1));
        flush();
      } else words.push(w);
    }
    flush();
    if (!actions.length) fail(USAGE);
    this.org.rules.push({ name, table: table.name, scope, when, then: actions });
    if (this.screen.kind === "form" && this.screen.form.table === table) this.refresh(this.screen.form);
    return `Business rule "${name}" is active (scope: ${scope === "form" ? "all forms" : "entity"})`;
  }

  private handlerCommand(args: string[]): string {
    this.admin();
    const [action, tableName = "", event = "", ...rest] = args;
    const table = this.org.table(tableName);
    const kind = (["onload", "onsave", "onchange"] as HandlerEvent[]).find((e) => e === event.toLowerCase()) ?? fail("The event is onload, onsave or onchange.");
    const column = kind === "onchange" ? this.org.column(table, rest[0] ?? "").name : undefined;
    const fn = (kind === "onchange" ? rest[1] : rest[0]) ?? fail("Which function? For example: handler add account onload Contoso.Account.onLoad.");
    if (action === "remove") {
      const at = this.handlers.findIndex((h) => h.table === table.name && h.event === kind && h.column === column && h.fn === fn);
      if (at < 0) fail("There is no such handler.");
      this.handlers.splice(at, 1);
      return "The handler is removed";
    }
    if (action !== "add") fail("Write: handler add <table> onload|onsave|onchange …");
    this.handlers.push({ table: table.name, event: kind, column, fn });
    return `${fn} runs on ${kind}${column ? ` of ${column}` : ""} of the ${table.label} form`;
  }

  private stepCommand(args: string[]): string {
    this.admin();
    const { org } = this;
    if (args[0] === "remove") {
      const at = org.steps.findIndex((s) => String(s.id) === args[1] || s.plugin === args[1]);
      if (at < 0) fail(`No step "${args[1] ?? ""}". Type steps to see them.`);
      const [gone] = org.steps.splice(at, 1);
      return `Unregistered: ${describeStep(gone)}`;
    }
    const USAGE = "Write: step add <plugin> <message> of <table> <stage> [async] [filter a,b] [preimage a,b] [postimage a,b] [order n].";
    const [action, pluginName = "", message = "", of, tableName = "", stageName = "", ...rest] = args;
    if (action !== "add" || of !== "of") fail(USAGE);
    const known = ["Create", "Update", "Delete", "Win", "Lose", "Close"].find((m) => m.toLowerCase() === message.toLowerCase()) ?? fail("The message is Create, Update, Delete, Win, Lose or Close.");
    if (!org.plugins.has(pluginName)) fail(`No plug-in named "${pluginName}". Loaded: ${[...org.plugins.keys()].join(", ") || "none"}.`);
    const table = tableName === "*" ? null : org.table(tableName);
    const stage = STAGES[stageName.toLowerCase()] ?? fail("The stage is prevalidation, preoperation or postoperation.");
    const step: Omit<Step, "id"> = { plugin: pluginName, message: known, table: table?.name ?? "*", stage, mode: "sync", filter: [], preImage: null, postImage: null, order: 1 };
    const list = (text: string | undefined) => (text ?? fail(USAGE)).split(",").filter(Boolean).map((c) => (table ? org.column(table, c.trim()).name : c.trim()));
    for (let i = 0; i < rest.length; i++) {
      const word = rest[i].toLowerCase();
      if (word === "async" || word === "sync") step.mode = word;
      else if (word === "filter") step.filter = list(rest[++i]);
      else if (word === "preimage") step.preImage = list(rest[++i]);
      else if (word === "postimage") step.postImage = list(rest[++i]);
      else if (word === "order") step.order = Number(rest[++i]) || 1;
      else fail(`${JSON.stringify(rest[i])} isn't expected. ${USAGE}`);
    }
    if (step.mode === "async" && stage !== 40) fail("Asynchronous steps can only run in PostOperation.");
    if (step.filter.length && known !== "Update") fail("Filtering attributes only work on the Update message.");
    if (step.preImage && known === "Create") fail("A pre-image isn't available on Create: the record doesn't exist yet.");
    if (step.postImage && (stage !== 40 || known === "Delete")) fail("A post-image is only available in PostOperation, and not on Delete.");
    return `Registered step ${org.addStep(step).id}: ${describeStep(step)}`;
  }

  private roleCommand(args: string[]): string {
    this.admin();
    const { org } = this;
    const [action, name = "", ...rest] = args;
    if (action === "add") {
      if (!name || org.roles.has(name)) fail(name ? `The role "${name}" already exists.` : "The role needs a name.");
      org.roles.set(name, { name, privileges: {} });
      return `Role "${name}" is created: it grants nothing yet`;
    }
    const role = [...org.roles.values()].find((r) => r.name.toLowerCase() === name.toLowerCase()) ?? fail(`No role "${name}". Roles: ${[...org.roles.keys()].join(", ")}.`);
    if (action === "assign" || action === "unassign") {
      const id = this.principal(rest[0] ?? "");
      const set = org.userRoles.get(id) ?? new Set<string>();
      if (action === "assign") set.add(role.name);
      else set.delete(role.name);
      org.userRoles.set(id, set);
      return `${rest[0]}: ${[...set].join(", ") || "no roles"}`;
    }
    if (action !== "set") fail("Write: role add|set|assign|unassign.");
    if (role.admin) fail("System Administrator can't be changed.");
    const table = org.table(rest[0] ?? "");
    if (table.system) fail(`Everyone reads ${table.plural} in this simulator.`);
    const rights = this.privileges(rest[1] ?? fail("Which privileges? For example: read,write or *."));
    const depth = DEPTHS.find((d) => d === rest[2]?.toLowerCase()) ?? fail(`The depth is ${DEPTHS.join(", ")}.`);
    const now: Partial<Record<Privilege, Depth>> = { ...role.privileges[table.name] };
    for (const r of rights) now[r] = depth;
    role.privileges = { ...role.privileges, [table.name]: now };
    return `${role.name} · ${table.label}: ${PRIVILEGES.map((p) => `${p} ${now[p] ?? "none"}`).join(", ")}`;
  }

  // ── Data commands ────────────────────────────────────────────────────────

  private fetch(xml: string): Omit<Entry, "command"> {
    const result: FetchResult = runFetch(this.org, xml);
    const grid = { columns: result.columns, rows: fetchText(this.org, result) };
    this.lastGrid = grid;
    return { error: false, text: `${grid.rows.length} ${grid.rows.length === 1 ? "row" : "rows"}${result.more ? " (there are more pages)" : ""}`, grid };
  }

  private http(text: string): Omit<Entry, "command"> {
    const [first, ...others] = text.split("\n");
    const m = /^(\w+)\s+(.+)$/.exec(first) ?? fail("Write the request as METHOD url, for example: GET accounts?$select=name.");
    let url = m[2].trim();
    let body = "";
    // A one-line request may end with its JSON body: POST accounts { "name": "X" }
    const inline = /^(\S+)\s+(\{[\s\S]*)$/.exec(url);
    if (inline) [url, body] = [inline[1], inline[2]];
    const headers: Record<string, string> = {};
    let inBody = Boolean(body);
    let inUrl = !inline;
    for (const raw of others) {
      const line = raw.trim();
      const header = /^([A-Za-z][\w-]*):\s*(.+)$/.exec(line);
      if (!inBody && line.startsWith("{")) inBody = true;
      if (inBody) body += `\n${raw}`;
      else if (header) {
        headers[header[1]] = header[2];
        inUrl = false;
      } else if (inUrl) url += line;
      else fail(`Can't read the line "${line}": headers look like Name: value, and the body is JSON.`);
    }
    const response = webApi(this.org, { method: m[1], url, headers, body: body || null });
    this.lastResponse = response;
    const value = response.body as { value?: unknown } | null;
    this.lastGrid = Array.isArray(value?.value) ? jsonGrid(value.value as Record<string, unknown>[]) : null;
    if (this.screen.kind === "form" && !this.screen.form.dirty) this.refresh(this.screen.form);
    const head = [`HTTP/1.1 ${response.status} ${STATUS_TEXT[response.status] ?? ""}`, ...(response.headers["OData-EntityId"] ? [`OData-EntityId: ${response.headers["OData-EntityId"]}`] : [])];
    return { error: response.status >= 400, text: response.body === null ? head.join("\n") : `${head.join("\n")}\n\n${JSON.stringify(response.body, null, 2)}` };
  }

  // ── The screen ───────────────────────────────────────────────────────────

  private viewRows(table: Table, viewName: string): Grid & { ids: string[] } {
    const view = table.views.find((v) => v.name === viewName) ?? table.views[0];
    const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    const xml = `<fetch><entity name="${table.name}">${view.columns.map((c) => `<attribute name="${c}"/>`).join("")}<filter>${view.filters.map((f) => `<condition attribute="${f.column}" operator="${f.op}"${f.value === undefined ? "" : ` value="${attr(f.value)}"`}/>`).join("")}</filter>${view.order ? `<order attribute="${view.order.column}" descending="${Boolean(view.order.desc)}"/>` : ""}</entity></fetch>`;
    const result = runFetch(this.org, xml);
    return { columns: view.columns.map((c) => table.columns[c].label), rows: fetchText(this.org, result), ids: result.rows.map((r) => r.id) };
  }

  columnGrid(table: Table): Grid {
    const what = (c: Column) => (c.options ? c.options.map((o) => `${o.value} = ${o.label}`).join(", ") : c.targets ? `→ ${c.targets.join(", ")}` : "");
    return {
      columns: ["Logical name", "Label", "Type", "Required", "Values"],
      rows: Object.values(table.columns).map((c) => [c.name, c.label, c.type, c.required && c.required !== "none" ? c.required : "", what(c)]),
    };
  }

  /** Everything the interface shows, as plain data. */
  model(): CrmModel {
    const { org } = this;
    const tables = [...org.tables.values()].map((t) => ({ name: t.name, label: t.label, plural: t.plural, set: t.set, custom: Boolean(t.custom), system: Boolean(t.system), readable: org.hasAny(org.userId, "read", t) }));
    return {
      user: { name: org.userName(org.userId), roles: [...(org.userRoles.get(org.userId) ?? [])], admin: org.isAdmin(org.userId) },
      users: [...org.rows("systemuser").values()].map((u) => String(u.fullname)),
      principals: [...org.rows("systemuser").values(), ...org.rows("team").values()].map((r) => String(r.fullname ?? r.name)),
      tables,
      screen: this.screenModel(),
      dialogs: this.dialogs,
      globalNotes: [...this.globalNotes.values()],
      entries: this.entries.slice(-150),
      console: this.console,
      events: org.events.slice(-150),
      traces: org.traces.slice(-50),
      steps: org.steps.map((s) => ({ id: s.id, text: describeStep(s) })),
      plugins: [...org.plugins.keys()],
      handlers: this.handlers.map((h) => `${org.table(h.table).label} · ${h.event}${h.column ? ` (${h.column})` : ""} → ${h.fn}`),
      rules: org.rules.map((r) => `${org.table(r.table).label} · ${r.name}`),
    };
  }

  private screenModel(): ScreenModel {
    const { org } = this;
    if (this.screen.kind === "home") return { kind: "home" };
    if (this.screen.kind === "view") {
      const table = org.table(this.screen.table);
      const grid = this.viewRows(table, this.screen.view);
      return { kind: "view", table: table.name, label: table.label, plural: table.plural, view: this.screen.view, views: table.views.map((v) => v.name), canCreate: !table.system && org.hasAny(org.userId, "create", table), metadata: this.columnGrid(table), ...grid };
    }
    const { form } = this.screen;
    const { table } = form;
    const fields = (names: string[]): FieldModel[] =>
      names
        .filter((n) => table.columns[n])
        .map((n) => {
          const column = table.columns[n];
          const state = form.control(n);
          return {
            name: n,
            label: state.label ?? column.label,
            type: column.type,
            value: org.display(column, form.values[n]),
            raw: column.type === "datetime" || column.type === "int" || column.type === "money" || column.type === "decimal" ? String(form.values[n] ?? "").replace(/T00:00:00Z$/, "") : null,
            visible: state.visible,
            disabled: form.disabled(n),
            required: form.requiredLevel(n),
            notes: [...state.notes.values()],
            options: column.type === "lookup" ? (form.disabled(n) ? [] : form.lookupChoices(column).map((c) => c.name)) : column.options ? form.options(column).map((o) => o.label) : null,
            custom: Boolean(column.custom),
          };
        });
    const related = !form.id
      ? []
      : org.relationships
          .filter((r) => r.parent === table.name && org.hasAny(org.userId, "read", org.table(r.child)))
          .map((r) => {
            const child = org.table(r.child);
            const rows = org.readable(child, org.userId).filter((x) => isRef(x[r.column]) && (x[r.column] as { id: string }).id === form.id);
            return { label: child.plural, table: child.name, relationship: r.name, rows: rows.map((x) => ({ id: String(x[child.id]), name: org.recordName(child, x) })) };
          });
    const rec = form.id ? org.find(table.name, form.id) : null;
    const can = (p: Privilege) => !table.system && rec !== null && org.can(org.userId, p, table, rec);
    const open = (form.saved.statecode ?? 0) === 0;
    const actions: ActionModel[] = [];
    if (form.formType <= 2) actions.push("save");
    if (rec && open && can("write")) {
      if (table.name === "lead") actions.push("qualify", "disqualify");
      else if (table.name === "opportunity") actions.push("win", "lose");
      else if (table.name === "incident") actions.push("resolve");
      else actions.push("deactivate");
    }
    if (rec && !open && can("write") && !table.system) actions.push("activate");
    if (can("assign")) actions.push("assign");
    if (can("share")) actions.push("share");
    if (can("delete")) actions.push("delete");
    return {
      kind: "form",
      table: table.name,
      label: table.label,
      id: form.id,
      title: form.title,
      formType: form.formType,
      dirty: form.dirty,
      status: table.columns.statuscode ? `${org.display(table.columns.statecode, form.saved.statecode)} · ${org.display(table.columns.statuscode, form.saved.statuscode)}` : "",
      owner: org.nameOf(form.saved.ownerid),
      notes: [...form.notes].map(([id, n]) => ({ id, ...n })),
      activeTab: form.activeTab,
      tabs: table.tabs
        .filter((t) => !form.hiddenTabs.has(t.name))
        .map((t) => ({
          name: t.name,
          label: form.tabLabels.get(t.name) ?? t.label,
          sections: t.sections.filter((s) => !form.hiddenSections.has(`${t.name}/${s.name}`)).map((s) => ({ name: s.name, label: s.label, fields: fields(s.columns) })),
        })),
      related,
      actions,
      metadata: this.columnGrid(table),
    };
  }
}

export function describeStep(s: Omit<Step, "id">): string {
  return [
    `${s.plugin}: ${s.message} of ${s.table}`,
    `${STAGE_NAMES[s.stage]} (${s.stage})`,
    s.mode,
    s.filter.length ? `filter ${s.filter.join(", ")}` : "",
    s.preImage ? `pre-image ${s.preImage.join(", ") || "all columns"}` : "",
    s.postImage ? `post-image ${s.postImage.join(", ") || "all columns"}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

/** The rows of a Web API answer, without annotations. */
function jsonGrid(rows: Record<string, unknown>[]): Grid {
  const columns = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((k) => !k.includes("@"));
  return { columns, rows: rows.map((r) => columns.map((c) => (r[c] === null || r[c] === undefined ? "" : typeof r[c] === "object" ? JSON.stringify(r[c]) : String(r[c])))) };
}

export type ActionModel = "save" | "qualify" | "disqualify" | "win" | "lose" | "resolve" | "deactivate" | "activate" | "assign" | "share" | "delete";
export type FieldModel = {
  name: string;
  label: string;
  type: ColumnType;
  value: string;
  /** Dates and numbers as they are typed. */
  raw: string | null;
  visible: boolean;
  disabled: boolean;
  required: RequiredLevel;
  notes: string[];
  options: string[] | null;
  custom: boolean;
};
export type ScreenModel =
  | { kind: "home" }
  | { kind: "view"; table: string; label: string; plural: string; view: string; views: string[]; columns: string[]; rows: string[][]; ids: string[]; canCreate: boolean; metadata: Grid }
  | {
      kind: "form";
      table: string;
      label: string;
      id: string | null;
      title: string;
      formType: number;
      dirty: boolean;
      status: string;
      owner: string;
      notes: { id: string; level: Level; text: string }[];
      activeTab: string;
      tabs: { name: string; label: string; sections: { name: string; label: string; fields: FieldModel[] }[] }[];
      related: { label: string; table: string; relationship: string; rows: { id: string; name: string }[] }[];
      actions: ActionModel[];
      metadata: Grid;
    };
export type CrmModel = {
  user: { name: string; roles: string[]; admin: boolean };
  users: string[];
  principals: string[];
  tables: { name: string; label: string; plural: string; set: string; custom: boolean; system: boolean; readable: boolean }[];
  screen: ScreenModel;
  dialogs: Dialog[];
  globalNotes: string[];
  entries: Entry[];
  console: ScriptLog[];
  events: EventEntry[];
  traces: TraceEntry[];
  steps: { id: number; text: string }[];
  plugins: string[];
  handlers: string[];
  rules: string[];
};

export type { Rec };
export const WEB_API_PREFIX = API;
