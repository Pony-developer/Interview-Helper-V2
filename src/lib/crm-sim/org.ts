/**
 * The simulated Dataverse environment: records, security roles and the event pipeline that every
 * Create, Update and Delete goes through. Deterministic: ids are sequential and the clock only
 * moves when something is executed, so replaying the same commands gives the same environment.
 */
import { baseRelationships, baseTables, ID_PREFIX, type Column, type Relationship, type Table } from "./metadata";

export type Ref = { table: string; id: string };
export type Val = string | number | boolean | null | Ref;
export type Rec = Record<string, Val>;

export const isRef = (v: unknown): v is Ref => typeof v === "object" && v !== null && "table" in v && "id" in v;
export const cleanId = (id: string) => id.toLowerCase().replace(/[{}]/g, "");

export class CrmError extends Error {
  constructor(
    message: string,
    readonly status = 400,
    readonly code = "0x80040203",
  ) {
    super(message);
    this.name = "CrmError";
  }
}
export function fail(message: string, status?: number, code?: string): never {
  throw new CrmError(message, status, code);
}

export const PRIVILEGES = ["create", "read", "write", "delete", "append", "appendto", "assign", "share"] as const;
export type Privilege = (typeof PRIVILEGES)[number];
/** How far a privilege reaches: own records, the business unit, the unit and those below it, everything. */
export const DEPTHS = ["none", "user", "bu", "deep", "org"] as const;
export type Depth = (typeof DEPTHS)[number];
export type Role = { name: string; admin?: boolean; /** table → privilege → depth */ privileges: Record<string, Partial<Record<Privilege, Depth>>> };

export type Stage = 10 | 20 | 40;
export const STAGE_NAMES: Record<Stage, string> = { 10: "PreValidation", 20: "PreOperation", 40: "PostOperation" };
export type Step = {
  id: number;
  plugin: string;
  message: string;
  /** A table, or "*" for any. */
  table: string;
  stage: Stage;
  mode: "sync" | "async";
  /** Update only: run when one of these columns is in the Target. Empty: always. */
  filter: string[];
  /** Columns of the pre-image and post-image (alias "image"; empty list: every column); null: no image. */
  preImage: string[] | null;
  postImage: string[] | null;
  order: number;
};

export type PluginContext = {
  message: string;
  table: string;
  id: string;
  target: Rec | null;
  stage: Stage;
  mode: "sync" | "async";
  depth: number;
  userId: string;
  initiatingUserId: string;
  shared: Map<string, unknown>;
  pre: Rec | null;
  post: Rec | null;
  parent: PluginContext | null;
  plugin: string;
};

export type RuleAction =
  | { type: "show" | "hide" | "lock" | "unlock" | "require" | "optional"; column: string }
  | { type: "set"; column: string; value: string }
  | { type: "error"; column: string; message: string };
export type BusinessRule = {
  name: string;
  table: string;
  /** "form": runs on forms only. "table": the platform enforces `set` and `error` on every save too. */
  scope: "form" | "table";
  when: { column: string; op: "eq" | "ne" | "gt" | "lt" | "null" | "not-null"; value?: string };
  then: RuleAction[];
};

export type EventEntry = { n: number; indent: number; kind: "message" | "step" | "main" | "rule" | "job" | "error"; text: string };
export type TraceEntry = { plugin: string; message: string; stage: string; depth: number; text: string; error: string | null };
export type Share = { table: string; id: string; principal: string; rights: Privilege[] };

/** What runs a registered plug-in; the SDK layer (sdk.ts) supplies it. */
export type PluginRunner = (org: Org, context: PluginContext, trace: (line: string) => void) => void;

type Job = { step: Step; context: PluginContext };

const MAX_DEPTH = 8;
const START = Date.UTC(2026, 2, 2, 9, 0, 0);
const CUSTOM_NAME = /^[a-z][a-z0-9]{1,7}_[a-z0-9_]+$/;
const COMMON = ["statecode", "statuscode", "ownerid", "owningbusinessunit", "createdon", "createdby", "modifiedon", "modifiedby"];

const copyData = (data: Map<string, Map<string, Rec>>) =>
  new Map([...data].map(([t, rows]) => [t, new Map([...rows].map(([id, r]) => [id, { ...r }]))] as const));

export const sameValue = (a: Val | undefined, b: Val | undefined) => {
  const x = a ?? null;
  const y = b ?? null;
  if (isRef(x) && isRef(y)) return x.table === y.table && x.id === y.id;
  return x === y;
};

const plural = (logical: string) =>
  /[^aeiou]y$/.test(logical) ? `${logical.slice(0, -1)}ies` : /(s|x|ch|sh)$/.test(logical) ? `${logical}es` : `${logical}s`;

export class Org {
  tables = new Map<string, Table>(baseTables().map((t) => [t.name, t]));
  relationships: Relationship[] = baseRelationships();
  data = new Map<string, Map<string, Rec>>();
  /** Alternate keys: table → sets of columns whose values are unique together. */
  keys = new Map<string, string[][]>();

  roles = new Map<string, Role>();
  /** Principal (user or team) id → names of the roles. */
  userRoles = new Map<string, Set<string>>();
  teamMembers = new Map<string, Set<string>>();
  shares: Share[] = [];
  /** Column security: "table.column" → user id → what they may do. */
  secured = new Map<string, Map<string, Set<"read" | "update">>>();

  steps: Step[] = [];
  plugins = new Map<string, unknown>();
  runPlugin: PluginRunner | null = null;
  rules: BusinessRule[] = [];

  userId = "";
  events: EventEntry[] = [];
  traces: TraceEntry[] = [];
  private clock = START;
  private counters = new Map<string, number>();
  private stepSeq = 0;
  private eventSeq = 0;
  private current: PluginContext | null = null;
  private running = false;
  private jobs: Job[] = [];
  private indent = 0;
  /** The platform itself is writing (QualifyLead, Close…): read-only columns may be set. */
  private trusted = false;
  /** Set while a plug-in uses the system user's service. */
  private override: string | null = null;

  // ── Metadata ─────────────────────────────────────────────────────────────

  /** Finds a table by logical name, entity set name or label. */
  findTable(name: string): Table | null {
    const key = name.toLowerCase();
    const direct = this.tables.get(key);
    if (direct) return direct;
    for (const t of this.tables.values()) if (t.set === key || t.label.toLowerCase() === key || t.plural.toLowerCase() === key) return t;
    return null;
  }

  table(name: string): Table {
    return this.findTable(name) ?? fail(`The entity with a name = '${name}' was not found in the MetadataCache.`, 404, "0x80041102");
  }

  column(table: Table, name: string): Column {
    const key = name.toLowerCase();
    return (Object.hasOwn(table.columns, key) ? table.columns[key] : undefined) ?? fail(`'${table.name}' entity doesn't contain attribute with Name = '${name}'.`, 400, "0x80041103");
  }

  addTable(name: string, label: string, pluralLabel: string): Table {
    const logical = name.toLowerCase();
    if (!CUSTOM_NAME.test(logical)) fail(`A custom table needs a publisher prefix, for example new_${logical.replace(/[^a-z0-9]/g, "")}.`);
    if (this.tables.has(logical)) fail(`A table named ${logical} already exists.`);
    const primary = `${logical.slice(0, logical.indexOf("_"))}_name`;
    const cols: Column[] = [
      { name: `${logical}id`, label, type: "id", readonly: true },
      { name: primary, label: "Name", type: "text", required: "required", custom: true },
      ...Object.values(this.table("account").columns).filter((c) => COMMON.includes(c.name)),
    ];
    const table: Table = {
      name: logical,
      set: plural(logical),
      label,
      plural: pluralLabel,
      id: `${logical}id`,
      primary,
      ownership: "user",
      custom: true,
      columns: Object.fromEntries(cols.map((c) => [c.name, { ...c }])),
      tabs: [
        { name: "general", label: "General", sections: [{ name: "general", label: "General", columns: [primary] }] },
        { name: "admin", label: "Administration", sections: [{ name: "admin", label: "Administration", columns: ["ownerid", "statuscode", "createdon", "modifiedon"] }] },
      ],
      views: [
        { name: `Active ${pluralLabel}`, columns: [primary, "ownerid", "createdon"], filters: [{ column: "statecode", op: "eq", value: "0" }], order: { column: primary } },
        { name: `Inactive ${pluralLabel}`, columns: [primary, "statuscode"], filters: [{ column: "statecode", op: "eq", value: "1" }], order: { column: primary } },
      ],
    };
    this.tables.set(logical, table);
    return table;
  }

  addColumn(tableName: string, column: Column): Column {
    const table = this.table(tableName);
    if (!CUSTOM_NAME.test(column.name)) fail(`A custom column needs a publisher prefix, for example new_${column.name.replace(/[^a-z0-9]/g, "")}.`);
    if (table.columns[column.name]) fail(`An attribute with the specified name ${column.name} already exists.`);
    table.columns[column.name] = { ...column, custom: true };
    table.tabs[0].sections[0].columns.push(column.name);
    if (column.type === "lookup")
      for (const target of column.targets ?? [])
        this.relationships.push({ name: `new_${target}_${table.name}`, parent: target, child: table.name, column: column.name, onDelete: "remove-link" });
    for (const rec of this.rows(table.name).values()) rec[column.name] = column.type === "bool" ? false : null;
    return table.columns[column.name];
  }

  // ── Reading ──────────────────────────────────────────────────────────────

  rows(table: string): Map<string, Rec> {
    let rows = this.data.get(table);
    if (!rows) this.data.set(table, (rows = new Map()));
    return rows;
  }

  /** A record without any security check. */
  find(table: string, id: string): Rec | null {
    return this.data.get(table)?.get(cleanId(id)) ?? null;
  }

  notFound(table: Table, id: string): never {
    return fail(`Entity '${table.name}' With Id = ${id} Does Not Exist`, 404, "0x80040217");
  }

  /** The record, checked against the current user's read privilege. */
  retrieve(tableName: string, id: string, userId = this.actingUser()): Rec {
    const table = this.table(tableName);
    const rec = this.find(table.name, id) ?? this.notFound(table, id);
    this.assertAccess(userId, "read", table, rec);
    return this.masked(table, rec, userId);
  }

  /** Every record the user may read. */
  readable(table: Table, userId = this.actingUser()): Rec[] {
    if (!this.hasAny(userId, "read", table)) this.missingPrivilege(userId, "read", table);
    return [...this.rows(table.name).values()].filter((r) => this.can(userId, "read", table, r)).map((r) => this.masked(table, r, userId));
  }

  /** Hides the values of secured columns the user may not read. */
  private masked(table: Table, rec: Rec, userId: string): Rec {
    const out = { ...rec };
    for (const key of this.secured.keys()) {
      const [t, c] = key.split(".");
      if (t === table.name && !this.columnAllowed(table.name, c, "read", userId)) out[c] = null;
    }
    return out;
  }

  columnAllowed(table: string, column: string, right: "read" | "update", userId = this.actingUser()) {
    const profile = this.secured.get(`${table}.${column}`);
    return !profile || this.isAdmin(userId) || Boolean(profile.get(userId)?.has(right));
  }

  nameOf(ref: Val | undefined): string {
    if (!isRef(ref)) return "";
    const table = this.findTable(ref.table);
    const rec = table && this.find(ref.table, ref.id);
    return rec && table ? this.recordName(table, rec) : "";
  }

  recordName(table: Table, rec: Rec) {
    return String(rec[table.primary] ?? "") || "(no name)";
  }

  userName(id: string) {
    return this.nameOf({ table: "systemuser", id }) || id;
  }

  /** A value as a user sees it: choice labels, record names, formatted money and dates. */
  display(column: Column, value: Val | undefined): string {
    if (value === null || value === undefined) return "";
    if (isRef(value)) return this.nameOf(value) || value.id;
    switch (column.type) {
      case "choice":
      case "state":
      case "status":
        return column.options?.find((o) => o.value === value)?.label ?? String(value);
      case "bool":
        return value ? "Yes" : "No";
      case "money":
        return `$${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      case "datetime":
        return String(value)
          .replace("T", " ")
          .slice(0, String(value).includes("T00:00:00") ? 10 : 16);
      default:
        return String(value);
    }
  }

  /** A record by name (case-insensitive) or id, without a security check. */
  lookup(table: Table, text: string): Rec {
    const needle = text.trim().toLowerCase();
    const byId = this.find(table.name, needle);
    if (byId) return byId;
    const hits = [...this.rows(table.name).values()].filter((r) => String(r[table.primary] ?? "").toLowerCase() === needle);
    if (hits.length === 1) return hits[0];
    if (hits.length > 1) return fail(`${hits.length} ${table.plural} are named "${text}": use the id instead.`);
    return fail(`No ${table.label.toLowerCase()} named "${text}".`, 404);
  }

  // ── Values ───────────────────────────────────────────────────────────────

  /** Checks a value against its column type; text input (from a form or the console) is converted. */
  coerce(table: Table, column: Column, input: unknown, text = false): Val {
    if (input === null || input === undefined || (text && input === "")) return null;
    const shown = typeof input === "object" ? JSON.stringify(input) : String(input);
    const bad = (expected: string): never => fail(`Cannot convert the value '${shown}' of column '${column.name}' to ${expected}.`);
    switch (column.type) {
      case "id":
        return cleanId(String(input));
      case "text":
      case "memo":
        return typeof input === "string" ? input : text ? String(input) : bad("a string");
      case "int":
      case "decimal":
      case "money": {
        const n = text && typeof input === "string" ? Number(input.replace(/[$\s,_]/g, "")) : input;
        if (typeof n !== "number" || !Number.isFinite(n)) return bad("a number");
        return column.type === "int" && !Number.isInteger(n) ? bad("a whole number") : n;
      }
      case "bool": {
        if (typeof input === "boolean") return input;
        const s = String(input).toLowerCase();
        if (text && ["yes", "true", "1"].includes(s)) return true;
        if (text && ["no", "false", "0"].includes(s)) return false;
        return bad("a Boolean");
      }
      case "datetime": {
        const m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(?::(\d{2}))?(?:\.\d+)?Z?)?$/.exec(shown);
        if (!m || Number.isNaN(Date.parse(m[1]))) return bad("a date (YYYY-MM-DD)");
        return `${m[1]}T${m[2] ?? "00:00"}:${m[3] ?? "00"}Z`;
      }
      case "choice":
      case "state":
      case "status": {
        const options = column.options ?? [];
        const hit = options.find((o) => (text ? o.label.toLowerCase() === shown.toLowerCase() || String(o.value) === shown : o.value === input));
        if (hit) return hit.value;
        return fail(
          `A validation error occurred. The value ${shown} of '${column.name}' on record of type '${table.name}' is outside the valid range. Accepted Values: ${options.map((o) => `${o.value} (${o.label})`).join(", ")}`,
          400,
          "0x8004431a",
        );
      }
      case "lookup": {
        const targets = column.targets ?? [];
        if (isRef(input)) {
          if (!targets.includes(input.table)) return fail(`The column '${column.name}' can't refer to the table '${input.table}': it points at ${targets.join(" or ")}.`);
          const id = cleanId(input.id);
          if (!this.find(input.table, id)) return this.notFound(this.table(input.table), id);
          return { table: input.table, id };
        }
        if (!text) return bad("a lookup reference");
        for (const [i, name] of targets.entries()) {
          const target = this.table(name);
          try {
            return { table: name, id: String(this.lookup(target, shown)[target.id]) };
          } catch (e) {
            if (i === targets.length - 1) throw e;
          }
        }
        return null;
      }
    }
  }

  // ── Security ─────────────────────────────────────────────────────────────

  actingUser() {
    return this.override ?? this.current?.userId ?? this.userId;
  }

  /** Runs `work` as the system user, as CreateOrganizationService(null) does in a plug-in. */
  asSystem<T>(work: () => T): T {
    const before = this.override;
    this.override = [...this.userRoles.keys()].find((id) => this.isAdmin(id)) ?? null;
    try {
      return work();
    } finally {
      this.override = before;
    }
  }

  isAdmin(userId: string) {
    return [...(this.userRoles.get(userId) ?? [])].some((r) => this.roles.get(r)?.admin);
  }

  teamsOf(userId: string) {
    return [...this.teamMembers].filter(([, members]) => members.has(userId)).map(([id]) => id);
  }

  businessUnitOf(principal: string): string {
    const bu = this.find("systemuser", principal)?.businessunitid ?? this.find("team", principal)?.businessunitid;
    return isRef(bu) ? bu.id : "";
  }

  /** Whether `unit` is `parent` or sits below it. */
  private within(parent: string, unit: string): boolean {
    for (let at = unit, guard = 0; at && guard < 20; guard++) {
      if (at === parent) return true;
      const up: Val | undefined = this.find("businessunit", at)?.parentbusinessunitid;
      at = isRef(up) ? up.id : "";
    }
    return false;
  }

  /** The depths a user holds: from their own roles (in their business unit) and from their teams' roles. */
  private grants(userId: string, right: Privilege, table: Table) {
    const level = (principal: string) =>
      Math.max(0, ...[...(this.userRoles.get(principal) ?? [])].map((r) => DEPTHS.indexOf(this.roles.get(r)?.privileges[table.name]?.[right] ?? "none")));
    const teams = this.teamsOf(userId);
    return [
      { level: level(userId), unit: this.businessUnitOf(userId), owners: [userId, ...teams] },
      ...teams.map((t) => ({ level: level(t), unit: this.businessUnitOf(t), owners: [t] })),
    ];
  }

  hasAny(userId: string, right: Privilege, table: Table) {
    if (this.isAdmin(userId)) return true;
    if (table.system) return right === "read";
    return this.grants(userId, right, table).some((g) => g.level > 0);
  }

  can(userId: string, right: Privilege, table: Table, rec: Rec): boolean {
    if (this.isAdmin(userId)) return true;
    if (table.system) return right === "read";
    const owner = isRef(rec.ownerid) ? rec.ownerid.id : "";
    const unit = isRef(rec.owningbusinessunit) ? rec.owningbusinessunit.id : "";
    const grants = this.grants(userId, right, table);
    const reaches = grants.some(
      (g) => g.level === 4 || (g.level === 3 && this.within(g.unit, unit)) || (g.level >= 2 && g.unit === unit) || (g.level >= 1 && g.owners.includes(owner)),
    );
    if (reaches) return true;
    // Sharing only helps users who hold the privilege at some depth.
    const principals = [userId, ...this.teamsOf(userId)];
    return (
      grants.some((g) => g.level > 0) &&
      this.shares.some((s) => s.table === table.name && s.id === rec[table.id] && principals.includes(s.principal) && s.rights.includes(right))
    );
  }

  private missingPrivilege(userId: string, right: Privilege, table: Table): never {
    const verb = right === "appendto" ? "AppendTo" : right[0].toUpperCase() + right.slice(1);
    return fail(`Principal user (${this.userName(userId)}) is missing prv${verb}${table.name[0].toUpperCase()}${table.name.slice(1)} privilege.`, 403, "0x80040220");
  }

  assertAccess(userId: string, right: Privilege, table: Table, rec: Rec) {
    if (!this.hasAny(userId, right, table)) this.missingPrivilege(userId, right, table);
    if (this.can(userId, right, table, rec)) return;
    const verb = right === "appendto" ? "AppendTo" : right[0].toUpperCase() + right.slice(1);
    fail(`SecLib::AccessCheckEx failed. ${this.userName(userId)} does not have ${verb}Access to the ${table.name} "${this.recordName(table, rec)}".`, 403, "0x80040220");
  }

  /** Setting a lookup needs Append on the child and AppendTo on the parent. */
  private assertAppend(userId: string, table: Table, rec: Rec, changes: Rec) {
    for (const value of Object.values(changes)) {
      if (!isRef(value)) continue;
      const parent = this.table(value.table);
      if (parent.system) continue;
      this.assertAccess(userId, "append", table, rec);
      const target = this.find(value.table, value.id);
      if (target) this.assertAccess(userId, "appendto", parent, target);
    }
  }

  // ── Transactions and the event pipeline ──────────────────────────────────

  now() {
    return new Date(this.clock).toISOString().replace(/\.\d+Z$/, "Z");
  }

  private log(kind: EventEntry["kind"], text: string, extra = 0) {
    this.events.push({ n: ++this.eventSeq, indent: this.indent + extra, kind, text });
    if (this.events.length > 400) this.events.splice(0, this.events.length - 400);
  }

  addStep(step: Omit<Step, "id">): Step {
    const s = { ...step, id: ++this.stepSeq };
    this.steps.push(s);
    return s;
  }

  newId(table: string) {
    const n = (this.counters.get(table) ?? 0) + 1;
    this.counters.set(table, n);
    return `${ID_PREFIX[table] ?? "cc000000"}-0000-4000-8000-${String(n).padStart(12, "0")}`;
  }

  /**
   * Runs one request as a transaction: if anything throws, every change is rolled back (the trace
   * log stays). Asynchronous steps run after it has committed, each in a transaction of its own.
   */
  request<T>(work: () => T): T {
    if (this.running) return work();
    this.clock += 60_000;
    const result = this.transaction(work);
    this.runJobs();
    return result;
  }

  private transaction<T>(work: () => T): T {
    const data = copyData(this.data);
    const shares = [...this.shares];
    const jobs = this.jobs.length;
    this.running = true;
    try {
      return work();
    } catch (e) {
      this.data = data;
      this.shares = shares;
      this.jobs.length = jobs;
      this.indent = 0;
      this.log("error", `Rolled back: ${e instanceof Error ? e.message : String(e)}`);
      throw e;
    } finally {
      this.running = false;
      this.trusted = false;
      this.override = null;
      this.current = null;
      this.indent = 0;
    }
  }

  private runJobs() {
    let guard = 0;
    for (let job = this.jobs.shift(); job && guard < 50; job = this.jobs.shift()) {
      guard++;
      const { step, context } = job;
      this.log("job", `System job · ${step.plugin} (async)`);
      try {
        this.transaction(() => {
          this.indent = context.depth;
          this.runStep(step, context);
        });
      } catch {
        // The job shows as failed in the trace log; the user's request has already succeeded.
      }
    }
    this.jobs.length = 0;
  }

  private runStep(step: Step, context: PluginContext) {
    const before = this.current;
    const lines: string[] = [];
    const record = (error: string | null) => {
      this.traces.push({
        plugin: step.plugin,
        message: `${context.message} ${context.table}`,
        stage: `${STAGE_NAMES[step.stage]}${step.mode === "async" ? " (async)" : ""}`,
        depth: context.depth,
        text: lines.join("\n"),
        error,
      });
      if (this.traces.length > 100) this.traces.shift();
    };
    this.current = context;
    try {
      this.runPlugin?.(this, context, (l) => lines.push(l));
      record(null);
    } catch (e) {
      record(e instanceof Error ? e.message : String(e));
      throw e;
    } finally {
      this.current = before;
    }
  }

  /** Runs one message through the pipeline: 10 → security check → 20 → main operation → 40. */
  private pipeline(message: string, table: Table, id: string, target: Rec | null, check: () => void, main: () => void) {
    const parent = this.current;
    const depth = (parent?.depth ?? 0) + 1;
    if (depth > MAX_DEPTH)
      fail(
        "This workflow job was canceled because the workflow that started it included an infinite loop. Correct the workflow logic and try again. (Depth is greater than 8)",
        400,
        "0x80044182",
      );
    const userId = this.actingUser();
    const found = this.find(table.name, id);
    const before = found ? { ...found } : null;
    const shared = new Map<string, unknown>();
    const outer = this.indent;
    this.log("message", `${message} ${table.name}${before ? ` "${this.recordName(table, before)}"` : ""} · depth ${depth}`);
    this.indent = outer + 1;

    const pick = (rec: Rec | null, columns: string[] | null): Rec | null =>
      rec && columns ? { ...Object.fromEntries((columns.length ? columns : Object.keys(rec)).map((c) => [c, rec[c] ?? null])), [table.id]: id } : null;
    const fire = (stage: Stage) => {
      const due = this.steps
        .filter(
          (s) =>
            s.stage === stage &&
            s.message.toLowerCase() === message.toLowerCase() &&
            (s.table === table.name || s.table === "*") &&
            (message !== "Update" || !s.filter.length || (target !== null && s.filter.some((c) => c in target))),
        )
        .sort((a, b) => a.order - b.order || a.id - b.id);
      for (const step of due) {
        const context: PluginContext = {
          message, table: table.name, id, target, stage, mode: step.mode, depth, userId,
          initiatingUserId: this.userId,
          shared,
          pre: pick(before, step.preImage),
          post: stage === 40 ? pick(this.find(table.name, id), step.postImage) : null,
          parent,
          plugin: step.plugin,
        };
        this.log("step", `${stage} ${STAGE_NAMES[stage]} · ${step.plugin}${step.mode === "async" ? " → queued as a system job" : ""}`);
        if (step.mode === "async") this.jobs.push({ step, context: { ...context, target: target && { ...target }, shared: new Map(shared) } });
        else {
          this.indent = outer + 2;
          this.runStep(step, context);
          this.indent = outer + 1;
        }
      }
    };

    fire(10);
    check();
    if (target) this.applyRules(table, before, target);
    fire(20);
    this.log("main", `30 Main operation · ${message} is written to the database`);
    main();
    fire(40);
    this.indent = outer;
  }

  /** Business rules with Entity scope: the server runs `set` and `error` on every Create and Update. */
  private applyRules(table: Table, before: Rec | null, target: Rec) {
    for (const rule of this.rules) {
      if (rule.table !== table.name || rule.scope !== "table" || !this.ruleApplies(rule, { ...before, ...target })) continue;
      for (const a of rule.then) {
        if (a.type === "error") {
          this.log("rule", `Business rule · ${rule.name}`);
          fail(a.message, 400, "0x80048d18");
        }
        if (a.type === "set") target[a.column] = this.coerce(table, this.column(table, a.column), a.value, true);
      }
    }
  }

  ruleApplies(rule: BusinessRule, rec: Rec): boolean {
    const table = this.table(rule.table);
    const column = this.column(table, rule.when.column);
    const value = rec[column.name] ?? null;
    if (rule.when.op === "null") return value === null || value === "";
    if (rule.when.op === "not-null") return value !== null && value !== "";
    const wanted = this.coerce(table, column, rule.when.value ?? "", true);
    if (rule.when.op === "eq") return sameValue(value, wanted);
    if (rule.when.op === "ne") return !sameValue(value, wanted);
    if (value === null || wanted === null || isRef(value) || isRef(wanted)) return false;
    return rule.when.op === "gt" ? value > wanted : value < wanted;
  }

  // ── Messages ─────────────────────────────────────────────────────────────

  /** Validates the values a caller sends; read-only columns are ignored, as in Dataverse. */
  private prepare(table: Table, input: Rec, userId: string): Rec {
    const out: Rec = {};
    for (const [name, value] of Object.entries(input)) {
      const column = this.column(table, name);
      if (column.type === "id" || (column.readonly && !this.trusted)) continue;
      out[column.name] = this.coerce(table, column, value);
      if (!this.columnAllowed(table.name, column.name, "update", userId))
        fail(`${this.userName(userId)} does not have update permissions to the '${column.name}' secured attribute on entity '${table.name}'.`, 403, "0x8004f507");
    }
    return out;
  }

  private checkKeys(table: Table, id: string, rec: Rec) {
    for (const key of this.keys.get(table.name) ?? []) {
      if (key.some((c) => rec[c] === null || rec[c] === undefined)) continue;
      for (const [otherId, other] of this.rows(table.name))
        if (otherId !== id && key.every((c) => sameValue(other[c], rec[c])))
          fail(
            `A record that has the attribute values ${key.map((c) => table.columns[c].label).join(", ")} already exists. The entity key requires that this set of attributes contains unique values.`,
            412,
            "0x80060892",
          );
    }
  }

  private computed(table: Table, rec: Rec) {
    if (table.columns.fullname && table.columns.lastname) rec.fullname = [rec.firstname, rec.lastname].filter(Boolean).join(" ") || null;
  }

  /** Keeps statecode and statuscode consistent. */
  private settleState(table: Table, rec: Rec, changes: Rec) {
    const reasons = table.columns.statuscode?.options;
    if (!reasons) return;
    const state = (changes.statecode ?? rec.statecode ?? 0) as number;
    if (typeof changes.statecode === "number" && (changes.statuscode ?? null) === null) {
      const current = reasons.find((o) => o.value === rec.statuscode);
      changes.statuscode = current?.state === state ? current.value : (reasons.find((o) => o.state === state)?.value ?? null);
    }
    if (typeof changes.statuscode === "number") {
      const reason = reasons.find((o) => o.value === changes.statuscode);
      if (reason?.state !== state)
        fail(
          `${changes.statuscode} is not a valid status code for state code ${table.columns.statecode.options?.find((o) => o.value === state)?.label ?? state} on ${table.name}.`,
          400,
          "0x80048408",
        );
    }
  }

  create(tableName: string, input: Rec): string {
    const table = this.table(tableName);
    return this.request(() => {
      const userId = this.actingUser();
      if (table.system) fail(`${table.plural} are read-only in this simulator.`, 403);
      const wanted = input[table.id];
      const target = this.prepare(table, input, userId);
      const id = typeof wanted === "string" ? cleanId(wanted) : this.newId(table.name);
      if (this.find(table.name, id)) fail("Cannot insert duplicate key.", 412, "0x80040237");
      // Plug-ins may change the Target, so it is read again for every use.
      const draft = (): Rec => {
        const owner: Ref = isRef(target.ownerid) ? target.ownerid : { table: "systemuser", id: userId };
        return { ...target, [table.id]: id, ownerid: owner, owningbusinessunit: { table: "businessunit", id: this.businessUnitOf(owner.id) } };
      };
      this.pipeline(
        "Create",
        table,
        id,
        target,
        () => {
          this.assertAccess(userId, "create", table, draft());
          this.assertAppend(userId, table, draft(), target);
        },
        () => {
          const rec: Rec = {};
          for (const c of Object.values(table.columns)) if (c.type !== "id") rec[c.name] = c.type === "bool" ? false : null;
          Object.assign(rec, draft());
          rec.statecode ??= 0;
          rec.statuscode ??= table.columns.statuscode?.options?.find((o) => o.state === rec.statecode)?.value ?? null;
          this.settleState(table, rec, { statuscode: rec.statuscode });
          if (table.name === "incident") {
            if (rec.customerid === null) fail("You should specify a parent contact or account.", 400, "0x80040200");
            rec.ticketnumber = `CAS-${1001 + this.rows("incident").size}`;
          }
          const me: Ref = { table: "systemuser", id: userId };
          Object.assign(rec, { createdon: this.now(), createdby: me, modifiedon: this.now(), modifiedby: me, versionnumber: 1 });
          this.computed(table, rec);
          this.checkKeys(table, id, rec);
          this.rows(table.name).set(id, rec);
        },
      );
      return id;
    });
  }

  update(tableName: string, rawId: string, input: Rec, options: { message?: "Win" | "Lose" | "Close" } = {}) {
    const table = this.table(tableName);
    const id = cleanId(rawId);
    this.request(() => {
      const userId = this.actingUser();
      if (table.system) fail(`${table.plural} are read-only in this simulator.`, 403);
      const existing = this.find(table.name, id) ?? this.notFound(table, id);
      const target = this.prepare(table, input, userId);
      const state = target.statecode;
      if (!options.message && typeof state === "number" && state !== 0 && state !== existing.statecode) {
        if (table.name === "opportunity")
          fail("This message can not be used to set the state of opportunity to Won or Lost. Use the WinOpportunity or LoseOpportunity message instead.", 400, "0x80043b0d");
        if (table.name === "incident" && state === 1)
          fail("This message can not be used to set the state of incident to Resolved. In order to set state of incident to Resolved, use the CloseIncidentRequest message instead.", 400, "0x80043b0d");
      }
      this.pipeline(
        options.message ?? "Update",
        table,
        id,
        target,
        () => {
          const changes = Object.keys(target);
          if (!changes.length || changes.some((c) => c !== "ownerid")) this.assertAccess(userId, "write", table, existing);
          if (target.ownerid && !sameValue(target.ownerid, existing.ownerid)) this.assertAccess(userId, "assign", table, existing);
          this.assertAppend(userId, table, existing, target);
        },
        () => {
          const rec = { ...(this.find(table.name, id) ?? this.notFound(table, id)) };
          const changes = { ...target };
          this.settleState(table, rec, changes);
          Object.assign(rec, changes);
          if (isRef(target.ownerid)) rec.owningbusinessunit = { table: "businessunit", id: this.businessUnitOf(target.ownerid.id) };
          Object.assign(rec, { modifiedon: this.now(), modifiedby: { table: "systemuser", id: userId }, versionnumber: Number(rec.versionnumber ?? 1) + 1 });
          this.computed(table, rec);
          this.checkKeys(table, id, rec);
          this.rows(table.name).set(id, rec);
        },
      );
    });
  }

  delete(tableName: string, rawId: string, cascaded = false) {
    const table = this.table(tableName);
    const id = cleanId(rawId);
    this.request(() => {
      const userId = this.actingUser();
      if (table.system) fail(`${table.plural} are read-only in this simulator.`, 403);
      const existing = this.find(table.name, id) ?? this.notFound(table, id);
      this.pipeline(
        "Delete",
        table,
        id,
        null,
        () => {
          if (!cascaded) this.assertAccess(userId, "delete", table, existing);
        },
        () => {
          for (const rel of this.relationships.filter((r) => r.parent === table.name)) {
            const child = this.table(rel.child);
            const children = [...this.rows(rel.child).values()].filter((r) => isRef(r[rel.column]) && (r[rel.column] as Ref).id === id);
            if (children.length && rel.onDelete === "restrict")
              fail(`The object you tried to delete is associated with another object and cannot be deleted. (${children.length} ${child.plural}, relationship ${rel.name})`, 400, "0x80040227");
            for (const c of children) {
              const childId = String(c[child.id]);
              if (rel.onDelete === "remove-link") this.rows(child.name).set(childId, { ...c, [rel.column]: null });
              else if (this.find(child.name, childId)) this.delete(child.name, childId, true);
            }
          }
          this.rows(table.name).delete(id);
          this.shares = this.shares.filter((s) => s.id !== id);
        },
      );
    });
  }

  /** Finishes an opportunity (Win, Lose) or a case (Close): the only way to reach those states. */
  close(message: "Win" | "Lose" | "Close", id: string, changes: Rec) {
    const table = this.table(message === "Close" ? "incident" : "opportunity");
    this.request(() => {
      const rec = this.find(table.name, id) ?? this.notFound(table, id);
      if (rec.statecode !== 0) fail(`The ${table.label.toLowerCase()} is already closed.`);
      this.asPlatform(() => this.update(table.name, id, changes, { message }));
    });
  }

  private asPlatform<T>(work: () => T): T {
    const before = this.trusted;
    this.trusted = true;
    try {
      return work();
    } finally {
      this.trusted = before;
    }
  }

  /** The QualifyLead message: creates an account, a contact and an opportunity and closes the lead. */
  qualify(leadId: string): { account: string; contact: string; opportunity: string } {
    return this.request(() => {
      const lead = this.retrieve("lead", leadId);
      const id = String(lead.leadid);
      if (lead.statecode !== 0) fail("The lead is already closed.");
      const account = this.create("account", { name: lead.companyname ?? lead.fullname, telephone1: lead.telephone1, numberofemployees: lead.numberofemployees });
      const contact = this.create("contact", {
        firstname: lead.firstname,
        lastname: lead.lastname,
        emailaddress1: lead.emailaddress1,
        jobtitle: lead.jobtitle,
        parentcustomerid: { table: "account", id: account },
      });
      this.update("account", account, { primarycontactid: { table: "contact", id: contact } });
      const opportunity = this.asPlatform(() =>
        this.create("opportunity", {
          name: lead.subject,
          parentaccountid: { table: "account", id: account },
          parentcontactid: { table: "contact", id: contact },
          estimatedvalue: lead.estimatedamount,
          opportunityratingcode: lead.leadqualitycode,
          originatingleadid: { table: "lead", id },
        }),
      );
      this.update("lead", id, { statecode: 1, statuscode: 3 });
      return { account, contact, opportunity };
    });
  }

  share(tableName: string, rawId: string, principal: string, rights: Privilege[]) {
    const table = this.table(tableName);
    const id = cleanId(rawId);
    const rec = this.find(table.name, id) ?? this.notFound(table, id);
    this.assertAccess(this.actingUser(), "share", table, rec);
    this.shares = this.shares.filter((s) => !(s.id === id && s.principal === principal));
    if (rights.length) this.shares.push({ table: table.name, id, principal, rights });
  }
}
