/** A simulated Dataverse Web API (OData v4): queries, writes, references and a few actions. */
import { runFetch, testCondition } from "./fetchxml";
import type { Column, Table } from "./metadata";
import { cleanId, CrmError, fail, isRef, type Org, type Rec, type Ref, type Val } from "./org";

export type HttpRequest = { method: string; url: string; headers: Record<string, string>; body: string | null };
export type HttpResponse = { status: number; headers: Record<string, string>; body: unknown };

export const API = "/api/data/v9.2";
export const ORG_URL = "https://assay.crm4.dynamics.example";
export const STATUS_TEXT: Record<number, string> = {
  200: "OK", 201: "Created", 204: "No Content", 304: "Not Modified", 400: "Bad Request", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed", 412: "Precondition Failed", 501: "Not Implemented",
};

const GUID = /^\{?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}?$/i;

// ── Names ───────────────────────────────────────────────────────────────────

type Nav = { nav: string; column: string; target: string };

/** Single-valued navigation properties: what `@odata.bind` and `$expand` use for lookups. */
export function navigations(table: Table): Nav[] {
  const out: Nav[] = [];
  for (const c of Object.values(table.columns)) {
    if (c.type !== "lookup") continue;
    for (const target of c.targets ?? []) {
      const nav =
        c.name === "regardingobjectid" ? `regardingobjectid_${target}_${table.name}` : c.name === "customerid" || c.name === "parentcustomerid" ? `${c.name}_${target}` : c.name;
      out.push({ nav, column: c.name, target });
    }
  }
  return out;
}

const propertyOf = (c: Column) => (c.type === "lookup" ? `_${c.name}_value` : c.name);

/** A column by its Web API property name (`_x_value` for lookups). */
function property(table: Table, name: string): Column {
  const m = /^_(.+)_value$/.exec(name);
  const column = m ? table.columns[m[1]] : Object.hasOwn(table.columns, name) ? table.columns[name] : undefined;
  if (!column || (m && column.type !== "lookup") || (!m && column.type === "lookup")) {
    const hint = column?.type === "lookup" && !m ? ` A lookup is read as _${name}_value.` : table.columns[name.toLowerCase()] && name !== name.toLowerCase() ? " Property names are case-sensitive: use the logical name." : "";
    fail(`Could not find a property named '${name}' on type 'Microsoft.Dynamics.CRM.${table.name}'.${hint}`, 400, "0x80060888");
  }
  return column!;
}

// ── Query options ───────────────────────────────────────────────────────────

/** Splits at a separator that isn't inside quotes or parentheses. */
function split(text: string, separator: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quoted = false;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "'") quoted = !quoted;
    else if (!quoted && (c === "(" || c === "[")) depth++;
    else if (!quoted && (c === ")" || c === "]")) depth--;
    else if (!quoted && depth === 0 && c === separator) {
      out.push(text.slice(start, i));
      start = i + 1;
    }
  }
  out.push(text.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

function options(query: string, separator = "&"): Map<string, string> {
  const out = new Map<string, string>();
  for (const part of split(query, separator)) {
    const eq = part.indexOf("=");
    const name = eq < 0 ? part : part.slice(0, eq);
    if (!["$select", "$filter", "$orderby", "$top", "$count", "$expand", "$apply", "fetchXml"].includes(name)) fail(`The query parameter '${name}' is not supported.`, 400, "0x80060888");
    out.set(name, eq < 0 ? "" : part.slice(eq + 1));
  }
  return out;
}

// ── $filter ─────────────────────────────────────────────────────────────────

type Token = { kind: "word" | "string" | "number" | "guid" | "date" | "punct"; text: string };
type Scope = { table: Table; vars: Map<string, Table> };
type Test = (rec: Rec, vars: Map<string, Rec>) => boolean;
type Literal = { kind: "string" | "number" | "bool" | "null" | "guid" | "date"; value: string | number | boolean | null };

function tokens(source: string): Token[] {
  const out: Token[] = [];
  const re = /\s*(?:('(?:[^']|'')*')|(\{?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\}?)|(\d{4}-\d{2}-\d{2}(?:T[\d:.]+Z?)?)|(-?\d+(?:\.\d+)?)|([A-Za-z_$][\w.$]*)|([()/,:=[\]]))/giy;
  let i = 0;
  const end = source.trimEnd().length;
  while (i < end) {
    re.lastIndex = i;
    const m = re.exec(source);
    if (!m) return fail(`Syntax error at position ${i} in '${source}'.`, 400, "0x80060888");
    i = re.lastIndex;
    if (m[1]) out.push({ kind: "string", text: m[1].slice(1, -1).replace(/''/g, "'") });
    else if (m[2]) out.push({ kind: "guid", text: m[2] });
    else if (m[3]) out.push({ kind: "date", text: m[3] });
    else if (m[4]) out.push({ kind: "number", text: m[4] });
    else if (m[5]) out.push({ kind: "word", text: m[5] });
    else out.push({ kind: "punct", text: m[6] });
  }
  return out;
}

class FilterParser {
  private at = 0;
  constructor(
    private org: Org,
    private source: string,
    private list = tokens(source),
  ) {}

  parse(scope: Scope): Test {
    const test = this.or(scope);
    if (this.at < this.list.length) this.error(`'${this.list[this.at].text}' is not expected here`);
    return test;
  }

  private error(why: string): never {
    return fail(`Syntax error in '${this.source}': ${why}.`, 400, "0x80060888");
  }
  private peek(text?: string) {
    const t = this.list[this.at];
    return text === undefined ? t : t && t.kind !== "string" && t.text === text ? t : undefined;
  }
  private take(text?: string): Token {
    const t = text === undefined ? this.list[this.at] : this.peek(text);
    if (!t) return this.error(text ? `'${text}' expected` : "the expression ends too early");
    this.at++;
    return t;
  }

  private or(scope: Scope): Test {
    let left = this.and(scope);
    while (this.peek("or")) {
      this.take();
      const [a, b] = [left, this.and(scope)];
      left = (r, v) => a(r, v) || b(r, v);
    }
    return left;
  }
  private and(scope: Scope): Test {
    let left = this.unary(scope);
    while (this.peek("and")) {
      this.take();
      const [a, b] = [left, this.unary(scope)];
      left = (r, v) => a(r, v) && b(r, v);
    }
    return left;
  }
  private unary(scope: Scope): Test {
    if (this.peek("not")) {
      this.take();
      const inner = this.unary(scope);
      return (r, v) => !inner(r, v);
    }
    if (this.peek("(")) {
      this.take();
      const inner = this.or(scope);
      this.take(")");
      return inner;
    }
    return this.comparison(scope);
  }

  private literal(): Literal {
    const t = this.take();
    if (t.kind === "string") return { kind: "string", value: t.text };
    if (t.kind === "number") return { kind: "number", value: Number(t.text) };
    if (t.kind === "guid") return { kind: "guid", value: cleanId(t.text) };
    if (t.kind === "date") return { kind: "date", value: t.text };
    if (t.kind === "word" && (t.text === "true" || t.text === "false")) return { kind: "bool", value: t.text === "true" };
    if (t.kind === "word" && t.text === "null") return { kind: "null", value: null };
    return this.error(`a value was expected instead of '${t.text}' (text needs single quotes)`);
  }

  /** A property path: `name`, `primarycontactid/fullname`, `o/estimatedvalue`. */
  private path(scope: Scope): { column: Column; table: Table; get: (rec: Rec, vars: Map<string, Rec>) => Val | undefined } {
    const first = this.take();
    if (first.kind !== "word") return this.error(`a column name was expected instead of '${first.text}'`);
    const variable = scope.vars.get(first.text);
    let table = variable ?? scope.table;
    let get = (rec: Rec | null, vars: Map<string, Rec>): Rec | null => (variable ? (vars.get(first.text) ?? null) : rec);
    let name = first.text;
    if (variable) {
      this.take("/");
      name = this.take().text;
    }
    while (this.peek("/")) {
      this.take();
      const nav = navigations(table).find((n) => n.nav === name) ?? fail(`Could not find a property named '${name}' on type 'Microsoft.Dynamics.CRM.${table.name}'.`, 400, "0x80060888");
      const [org, before] = [this.org, get];
      get = (rec, vars) => {
        const ref = before(rec, vars)?.[nav.column];
        return isRef(ref) && ref.table === nav.target ? org.find(ref.table, ref.id) : null;
      };
      table = this.org.table(nav.target);
      name = this.take().text;
    }
    const column = property(table, name);
    return { column, table, get: (rec, vars) => get(rec, vars)?.[column.name] };
  }

  private comparison(scope: Scope): Test {
    const t = this.peek();
    if (!t) return this.error("the expression ends too early");
    const next = this.list[this.at + 1];
    const called = next?.kind === "punct" && next.text === "(";

    if (t.kind === "word" && called && ["contains", "startswith", "endswith"].includes(t.text)) {
      this.take();
      this.take("(");
      const p = this.path(scope);
      if (!["text", "memo"].includes(p.column.type)) fail(`The function '${t.text}' works on text: '${p.column.name}' isn't a text column.`, 400, "0x80060888");
      this.take(",");
      const value = String(this.literal().value ?? "").toLowerCase();
      this.take(")");
      return (r, v) => {
        const s = String(p.get(r, v) ?? "").toLowerCase();
        return t.text === "contains" ? s.includes(value) : t.text === "startswith" ? s.startsWith(value) : s.endsWith(value);
      };
    }
    if (t.kind === "word" && called && t.text.startsWith("Microsoft.Dynamics.CRM.")) return this.queryFunction(scope, t.text.slice("Microsoft.Dynamics.CRM.".length));

    // Collections: rel/any(o:o/x eq 1)
    const rel = t.kind === "word" && this.list[this.at + 1]?.text === "/" && /^(any|all)$/.test(this.list[this.at + 2]?.text ?? "") ? this.org.relationships.find((r) => r.name === t.text && r.parent === scope.table.name) : undefined;
    if (rel) {
      this.take();
      this.take("/");
      const kind = this.take().text;
      this.take("(");
      const child = this.org.table(rel.child);
      const org = this.org;
      let inner: Test = () => true;
      let variable = "";
      if (!this.peek(")")) {
        variable = this.take().text;
        this.take(":");
        inner = this.or({ table: scope.table, vars: new Map([...scope.vars, [variable, child]]) });
      }
      this.take(")");
      return (r, v) => {
        const id = String(r[scope.table.id]);
        const children = org.readable(child).filter((c) => isRef(c[rel.column]) && (c[rel.column] as Ref).id === id);
        const test = (c: Rec) => inner(r, new Map([...v, [variable, c]]));
        return kind === "any" ? children.some(test) : children.every(test);
      };
    }

    const p = this.path(scope);
    const op = this.take();
    if (!["eq", "ne", "gt", "ge", "lt", "le"].includes(op.text)) return this.error(`'${op.text}' is not an operator (use eq, ne, gt, ge, lt, le)`);
    const lit = this.literal();
    if (lit.kind === "null") {
      if (op.text !== "eq" && op.text !== "ne") return this.error("null only works with eq and ne");
      return (r, v) => ((p.get(r, v) ?? null) === null) === (op.text === "eq");
    }
    const expected: Record<string, Literal["kind"][]> = {
      text: ["string"], memo: ["string"], int: ["number"], decimal: ["number"], money: ["number"], choice: ["number"], state: ["number"], status: ["number"],
      bool: ["bool"], datetime: ["date"], lookup: ["guid", "string"], id: ["guid", "string"],
    };
    if (!expected[p.column.type].includes(lit.kind))
      fail(`A binary operator with incompatible types was detected. Found '${p.column.name}' (${p.column.type}) and a ${lit.kind} for operator kind '${op.text}'.`, 400, "0x80060888");
    const { org } = this;
    return (r, v) => {
      const value = p.get(r, v);
      if (op.text !== "ne" && (value === null || value === undefined)) return false;
      return testCondition(org, p.table, p.column, value ?? null, op.text, [String(lit.value)]);
    };
  }

  /** Query functions: Microsoft.Dynamics.CRM.LastXDays(PropertyName='createdon',PropertyValue=30). */
  private queryFunction(scope: Scope, name: string): Test {
    const operators: Record<string, string> = {
      Today: "today", Yesterday: "yesterday", Tomorrow: "tomorrow", ThisMonth: "this-month", LastMonth: "last-month", NextMonth: "next-month", ThisYear: "this-year",
      LastXDays: "last-x-days", NextXDays: "next-x-days", LastXMonths: "last-x-months", NextXMonths: "next-x-months", OlderThanXMonths: "olderthan-x-months", OlderThanXDays: "olderthan-x-days",
      OnOrAfter: "on-or-after", OnOrBefore: "on-or-before", On: "on", EqualUserId: "eq-userid", NotEqualUserId: "ne-userid", EqualBusinessId: "eq-businessid", EqualUserTeams: "eq-userteams",
      In: "in", NotIn: "not-in", Between: "between", NotBetween: "not-between", BeginsWith: "begins-with", EndsWith: "ends-with",
    };
    const op = operators[name] ?? fail(`The query function 'Microsoft.Dynamics.CRM.${name}' isn't known to this simulator.`, 400, "0x80060888");
    this.take();
    this.take("(");
    let column: Column | null = null;
    const args: string[] = [];
    while (!this.peek(")")) {
      const key = this.take().text;
      this.take("=");
      if (key === "PropertyName") {
        const path = String(this.literal().value);
        column = scope.table.columns[path.replace(/^_(.+)_value$/, "$1")] ?? property(scope.table, path);
      } else if (this.peek("[")) {
        this.take();
        while (!this.peek("]")) {
          args.push(String(this.literal().value));
          if (this.peek(",")) this.take();
        }
        this.take("]");
      } else args.push(String(this.literal().value));
      if (this.peek(",")) this.take();
    }
    this.take(")");
    const found = column ?? this.error(`${name} needs PropertyName`);
    return (r) => testCondition(this.org, scope.table, found, r[found.name], op, args);
  }
}

const filterOf = (org: Org, table: Table, expression: string): Test => new FilterParser(org, expression).parse({ table, vars: new Map() });

// ── Reading ─────────────────────────────────────────────────────────────────

type Shape = { select: Column[] | null; expand: { nav: string; shape: Shape; opts: Map<string, string>; single: Nav | null; rel: { child: Table; column: string } | null }[] };

function shapeOf(org: Org, table: Table, opts: Map<string, string>): Shape {
  const select = opts.get("$select");
  const expand = opts.get("$expand");
  return {
    select: select ? split(select, ",").map((p) => property(table, p)) : null,
    expand: expand
      ? split(expand, ",").map((part) => {
          const m = /^(\w+)(?:\(([\s\S]*)\))?$/.exec(part) ?? fail(`Syntax error in $expand: '${part}'.`, 400, "0x80060888");
          const inner = options(m[2] ?? "", ";");
          const single = navigations(table).find((n) => n.nav === m[1]) ?? null;
          const rel = org.relationships.find((r) => r.name === m[1] && r.parent === table.name) ?? null;
          if (!single && !rel)
            fail(
              `Could not find a property named '${m[1]}' on type 'Microsoft.Dynamics.CRM.${table.name}'. Navigation properties: ${[...navigations(table).map((n) => n.nav), ...org.relationships.filter((r) => r.parent === table.name).map((r) => r.name)].join(", ")}.`,
              400,
              "0x80060888",
            );
          const target = org.table(single ? single.target : rel!.child);
          return { nav: m[1], shape: shapeOf(org, target, inner), opts: inner, single, rel: rel ? { child: target, column: rel.column } : null };
        })
      : [],
  };
}

const etag = (rec: Rec) => `W/"${100_000 + Number(rec.versionnumber ?? 1)}"`;

function toJson(org: Org, table: Table, rec: Rec, shape: Shape, annotate: boolean): Record<string, unknown> {
  const out: Record<string, unknown> = { "@odata.etag": etag(rec) };
  const id = table.columns[table.id];
  const columns = shape.select ? [...shape.select, ...(shape.select.includes(id) ? [] : [id])] : Object.values(table.columns);
  for (const c of columns) {
    const value = rec[c.name] ?? null;
    const name = propertyOf(c);
    if (annotate && value !== null && ["choice", "state", "status", "lookup", "money", "datetime", "bool"].includes(c.type)) out[`${name}@OData.Community.Display.V1.FormattedValue`] = org.display(c, value);
    if (annotate && isRef(value)) out[`${name}@Microsoft.Dynamics.CRM.lookuplogicalname`] = value.table;
    out[name] = isRef(value) ? value.id : value;
  }
  for (const e of shape.expand) {
    if (e.single) {
      const ref = rec[e.single.column];
      const target = isRef(ref) && ref.table === e.single.target ? org.find(ref.table, ref.id) : null;
      out[e.nav] = target && org.can(org.actingUser(), "read", org.table(e.single.target), target) ? toJson(org, org.table(e.single.target), target, e.shape, annotate) : null;
    } else if (e.rel) {
      const { child, column } = e.rel;
      const children = query(org, child, org.readable(child).filter((r) => isRef(r[column]) && (r[column] as Ref).id === rec[table.id]), e.opts);
      out[e.nav] = children.map((c) => toJson(org, child, c, e.shape, annotate));
    }
  }
  return out;
}

const sortable = (v: Val | undefined) => (isRef(v) ? v.id : typeof v === "boolean" ? Number(v) : typeof v === "string" ? v.toLowerCase() : (v ?? null));

function query(org: Org, table: Table, records: Rec[], opts: Map<string, string>): Rec[] {
  let rows = records;
  const filter = opts.get("$filter");
  if (filter) {
    const test = filterOf(org, table, filter);
    rows = rows.filter((r) => test(r, new Map()));
  }
  const orderby = opts.get("$orderby");
  if (orderby) {
    const keys = split(orderby, ",").map((part) => {
      const [name, dir, ...rest] = part.split(/\s+/);
      if (rest.length || (dir && !["asc", "desc"].includes(dir))) fail(`Syntax error in $orderby: '${part}'.`, 400, "0x80060888");
      return { column: property(table, name), desc: dir === "desc" };
    });
    rows = [...rows].sort((a, b) => {
      for (const { column, desc } of keys) {
        const [x, y] = [sortable(a[column.name]), sortable(b[column.name])];
        if (x === y) continue;
        const c = x === null ? -1 : y === null ? 1 : x < y ? -1 : 1;
        return desc ? -c : c;
      }
      return 0;
    });
  }
  const top = opts.get("$top");
  if (top !== undefined) {
    if (!/^\d+$/.test(top)) fail(`Invalid value '${top}' for $top query option found. It must be a non-negative integer.`, 400, "0x80060888");
    rows = rows.slice(0, Number(top));
  }
  return rows;
}

/** $apply: an optional filter(…), then groupby(…) or aggregate(…). */
function apply(org: Org, table: Table, records: Rec[], expression: string): Record<string, unknown>[] {
  let rows = records;
  const steps = split(expression, "/");
  for (const [i, step] of steps.entries()) {
    const m = /^(filter|groupby|aggregate)\(([\s\S]*)\)$/.exec(step) ?? fail(`Syntax error in $apply: '${step}'.`, 400, "0x80060888");
    if (m[1] === "filter") {
      const test = filterOf(org, table, m[2]);
      rows = rows.filter((r) => test(r, new Map()));
      if (i === steps.length - 1) fail("$apply needs groupby(…) or aggregate(…).", 400, "0x80060888");
      continue;
    }
    const parts = m[1] === "groupby" ? split(m[2], ",") : ["()", step];
    const by = /^\(([\s\S]*)\)$/.exec(parts[0] ?? "") ?? fail("groupby needs its columns in parentheses: groupby((column),aggregate(…)).", 400, "0x80060888");
    const columns = split(by[1], ",").map((p) => property(table, p));
    const agg = parts[1] ? (/^aggregate\(([\s\S]*)\)$/.exec(parts[1]) ?? fail(`Syntax error in $apply: '${parts[1]}'.`, 400, "0x80060888")) : null;
    const measures = agg
      ? split(agg[1], ",").map((text) => {
          const count = /^\$count as (\w+)$/.exec(text);
          if (count) return { as: count[1], of: (members: Rec[]) => members.length };
          const full = /^(\w+) with (sum|average|min|max|countdistinct) as (\w+)$/.exec(text) ?? fail(`Syntax error in aggregate: '${text}'. Write "column with sum as alias" or "$count as alias".`, 400, "0x80060888");
          const column = property(table, full[1]);
          return {
            as: full[3],
            of: (members: Rec[]) => {
              const nums = members.map((r) => r[column.name]).filter((v): v is number => typeof v === "number");
              const sum = nums.reduce((a, b) => a + b, 0);
              if (full[2] === "countdistinct") return new Set(members.map((r) => sortable(r[column.name])).filter((v) => v !== null)).size;
              if (!nums.length) return null;
              return full[2] === "sum" ? sum : full[2] === "average" ? sum / nums.length : full[2] === "min" ? Math.min(...nums) : Math.max(...nums);
            },
          };
        })
      : [];
    const groups = new Map<string, Rec[]>();
    for (const r of rows) {
      const k = JSON.stringify(columns.map((c) => sortable(r[c.name])));
      groups.set(k, [...(groups.get(k) ?? []), r]);
    }
    if (!columns.length && !groups.size) groups.set("", []);
    return [...groups.values()].map((members) => ({
      ...Object.fromEntries(columns.map((c) => [propertyOf(c), sortableRaw(members[0]?.[c.name])])),
      ...Object.fromEntries(measures.map((x) => [x.as, x.of(members)])),
    }));
  }
  return [];
}
const sortableRaw = (v: Val | undefined) => (isRef(v) ? v.id : (v ?? null));

// ── Writing ─────────────────────────────────────────────────────────────────

/** Finds the record a path like `/accounts(id)` or `accounts(accountnumber='ACC-001')` names. */
function resolve(org: Org, path: string): { table: Table; key: string } {
  const m = /^(?:https?:\/\/[^/]+)?(?:\/api\/data\/v9\.\d)?\/?(\w+)\(([^)]*)\)$/.exec(path.trim()) ?? fail(`'${path}' isn't a record: write /accounts(<id>).`, 400, "0x80060888");
  const table = [...org.tables.values()].find((t) => t.set === m[1]) ?? segmentError(org, m[1]);
  return { table, key: m[2] };
}

function segmentError(org: Org, name: string): never {
  const close = [...org.tables.values()].find((t) => t.name === name.toLowerCase() || t.set === name.toLowerCase());
  return fail(`Resource not found for the segment '${name}'.${close ? ` The Web API uses the entity set name '${close.set}'.` : ""}`, 404, "0x8006088a");
}

/** The id behind a key: a GUID, or the values of an alternate key. Null when nothing matches. */
function idOf(org: Org, table: Table, key: string): { id: string | null; values: Rec } {
  if (GUID.test(key)) return { id: cleanId(key), values: {} };
  const values: Rec = {};
  for (const part of split(key, ",")) {
    const m = /^(\w+)=('?)(.*?)\2$/.exec(part) ?? fail(`Bad key '${key}': use an id or an alternate key, for example accounts(accountnumber='ACC-001').`, 400, "0x80060888");
    const column = property(table, m[1]);
    values[column.name] = org.coerce(table, column, m[3], true);
  }
  const names = Object.keys(values).sort().join();
  if (!(org.keys.get(table.name) ?? []).some((k) => [...k].sort().join() === names))
    fail(`The key property '${names}' is not an alternate key of '${table.name}'.`, 400, "0x80060888");
  const hit = [...org.rows(table.name).values()].find((r) => Object.entries(values).every(([c, v]) => r[c] === v));
  return { id: hit ? String(hit[table.id]) : null, values };
}

function mustFind(org: Org, table: Table, key: string): Rec {
  const { id } = idOf(org, table, key);
  return org.retrieve(table.name, id ?? org.notFound(table, key), org.actingUser());
}

type Nested = { relColumn: string; child: Table; body: Record<string, unknown> };

/** Reads a JSON body into column values. Related records to create come back separately. */
function readBody(org: Org, table: Table, body: Record<string, unknown>): { values: Rec; children: Nested[] } {
  const values: Rec = {};
  const children: Nested[] = [];
  for (const [name, raw] of Object.entries(body)) {
    const bind = /^(.+)@odata\.bind$/.exec(name);
    if (bind) {
      const nav =
        navigations(table).find((n) => n.nav === bind[1] || (n.column === "ownerid" && bind[1] === "ownerid")) ??
        fail(`An undeclared property '${bind[1]}' which only has property annotations in the payload but no property value was found in the payload. Navigation properties of ${table.name}: ${navigations(table).map((n) => n.nav).join(", ")}.`, 400, "0x80048d19");
      if (raw === null) values[nav.column] = null;
      else {
        const target = resolve(org, String(raw));
        const { id } = idOf(org, target.table, target.key);
        values[nav.column] = { table: target.table.name, id: id ?? org.notFound(target.table, target.key) };
      }
      continue;
    }
    if (name.includes("@")) continue;
    const nav = navigations(table).find((n) => n.nav === name);
    if (nav && raw !== null && typeof raw === "object") {
      const target = org.table(nav.target);
      values[nav.column] = { table: target.name, id: createDeep(org, target, raw as Record<string, unknown>) };
      continue;
    }
    const rel = org.relationships.find((r) => r.name === name && r.parent === table.name);
    if (rel && Array.isArray(raw)) {
      for (const b of raw) children.push({ relColumn: rel.column, child: org.table(rel.child), body: b as Record<string, unknown> });
      continue;
    }
    const lookupName = /^_(.+)_value$/.exec(name)?.[1] ?? name;
    if (table.columns[lookupName]?.type === "lookup") {
      if (raw === null) values[lookupName] = null;
      else {
        const navs = navigations(table).filter((n) => n.column === lookupName);
        fail(`CRM do not support direct update of Entity Reference properties, Use Navigation properties instead. ("${navs[0].nav}@odata.bind": "/${org.table(navs[0].target).set}(<id>)")`, 400, "0x80048d19");
      }
      continue;
    }
    if (!Object.hasOwn(table.columns, name)) fail(`Invalid property '${name}' was found in entity 'Microsoft.Dynamics.CRM.${table.name}'.`, 400, "0x80048d19");
    const column = table.columns[name];
    values[name] = column.type === "datetime" && typeof raw === "string" ? org.coerce(table, column, raw) : (raw as Val);
  }
  return { values, children };
}

function createDeep(org: Org, table: Table, body: Record<string, unknown>): string {
  return org.request(() => {
    const { values, children } = readBody(org, table, body);
    const id = org.create(table.name, values);
    for (const c of children) {
      const inner = readBody(org, c.child, c.body);
      org.create(c.child.name, { ...inner.values, [c.relColumn]: { table: table.name, id } });
    }
    return id;
  });
}

// ── Requests ────────────────────────────────────────────────────────────────

const json = (body: unknown, status = 200): HttpResponse => ({ status, headers: { "Content-Type": "application/json; odata.metadata=minimal", "OData-Version": "4.0" }, body });
const noContent = (headers: Record<string, string> = {}): HttpResponse => ({ status: 204, headers: { "OData-Version": "4.0", ...headers }, body: null });
const entityUrl = (table: Table, id: string) => `${ORG_URL}${API}/${table.set}(${id})`;

function parseBody(body: string | null): Record<string, unknown> {
  if (!body?.trim()) return {};
  try {
    const v: unknown = JSON.parse(body);
    if (v && typeof v === "object" && !Array.isArray(v)) return v as Record<string, unknown>;
  } catch (e) {
    fail(`Invalid JSON in the request body: ${e instanceof Error ? e.message : String(e)}`, 400, "0x80048d19");
  }
  return fail("The request body must be a JSON object.", 400, "0x80048d19");
}

function refOf(org: Org, body: Record<string, unknown>, field: string, table: string): string {
  const inner = body[field] as Record<string, unknown> | undefined;
  const key = table === "incident" ? "incidentid" : "opportunityid";
  const bind = inner?.[`${key}@odata.bind`];
  if (typeof bind !== "string") return fail(`The action needs ${field} with "${key}@odata.bind": "/${org.table(table).set}(<id>)".`, 400, "0x80048d19");
  const target = resolve(org, bind);
  return String(mustFind(org, target.table, target.key)[target.table.id]);
}

function unbound(org: Org, method: string, name: string, body: string | null): HttpResponse | null {
  const action = name.replace(/\(\)$/, "");
  if (action === "WhoAmI") {
    if (method !== "GET") fail("WhoAmI is a function: call it with GET.", 405, "0x8006088a");
    return json({ "@odata.context": `${ORG_URL}${API}/$metadata#Microsoft.Dynamics.CRM.WhoAmIResponse`, BusinessUnitId: org.businessUnitOf(org.actingUser()), UserId: org.actingUser(), OrganizationId: "0a550000-0000-4000-8000-000000000001" });
  }
  if (!["WinOpportunity", "LoseOpportunity", "CloseIncident"].includes(action)) return null;
  if (method !== "POST") fail(`${action} is an action: call it with POST.`, 405, "0x8006088a");
  const data = parseBody(body);
  if (action === "CloseIncident") {
    const id = refOf(org, data, "IncidentResolution", "incident");
    const subject = (data.IncidentResolution as Record<string, unknown>).subject;
    org.close("Close", id, { statecode: 1, statuscode: typeof data.Status === "number" && data.Status > 0 ? data.Status : 5, resolution: typeof subject === "string" ? subject : null });
    return noContent();
  }
  const id = refOf(org, data, "OpportunityClose", "opportunity");
  const won = action === "WinOpportunity";
  const revenue = (data.OpportunityClose as Record<string, unknown>).actualrevenue;
  org.close(won ? "Win" : "Lose", id, {
    statecode: won ? 1 : 2,
    statuscode: typeof data.Status === "number" && data.Status > 0 ? data.Status : won ? 3 : 4,
    actualvalue: typeof revenue === "number" ? revenue : won ? (org.find("opportunity", id)?.estimatedvalue ?? null) : 0,
    actualclosedate: `${org.now().slice(0, 10)}T00:00:00Z`,
  });
  return noContent();
}

function definitions(org: Org, path: string): HttpResponse {
  const m = /^EntityDefinitions(?:\(LogicalName='(\w+)'\))?(\/Attributes)?$/.exec(path) ?? fail(`Resource not found for the segment '${path}'.`, 404, "0x8006088a");
  const describe = (t: Table) => ({ LogicalName: t.name, EntitySetName: t.set, PrimaryIdAttribute: t.id, PrimaryNameAttribute: t.primary, OwnershipType: t.ownership === "user" ? "UserOwned" : "OrganizationOwned", IsCustomEntity: Boolean(t.custom) });
  if (!m[1]) return json({ value: [...org.tables.values()].map(describe) });
  const table = org.table(m[1]);
  if (!m[2]) return json(describe(table));
  const types: Record<string, string> = { id: "Uniqueidentifier", text: "String", memo: "Memo", int: "Integer", decimal: "Decimal", money: "Money", bool: "Boolean", datetime: "DateTime", choice: "Picklist", lookup: "Lookup", state: "State", status: "Status" };
  return json({ value: Object.values(table.columns).map((c) => ({ LogicalName: c.name, AttributeType: types[c.type], RequiredLevel: c.required === "required" ? "ApplicationRequired" : c.required === "recommended" ? "Recommended" : "None" })) });
}

/** Handles one request; errors become OData error responses. */
export function webApi(org: Org, request: HttpRequest): HttpResponse {
  try {
    return handle(org, request);
  } catch (e) {
    if (!(e instanceof CrmError)) throw e;
    return json({ error: { code: e.code, message: e.message } }, e.status);
  }
}

/** Percent-decoding that leaves text alone when it isn't encoded (people type raw URLs here). */
function decoded(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

function handle(org: Org, { method, url, headers, body }: HttpRequest): HttpResponse {
  const clean = url.replace(/^https?:\/\/[^/]+/, "").replace(/^\/?api\/data\/v9\.\d\/?/, "").replace(/^\//, "");
  const mark = clean.indexOf("?");
  const path = decoded(mark < 0 ? clean : clean.slice(0, mark)).replace(/\/$/, "");
  const search = mark < 0 ? "" : decoded(clean.slice(mark + 1));
  if (!path) return json({ "@odata.context": `${ORG_URL}${API}/$metadata`, value: [...org.tables.values()].map((t) => ({ name: t.set, kind: "EntitySet", url: t.set })) });
  if (path.startsWith("EntityDefinitions")) return definitions(org, path);
  if (path === "$batch") return fail("$batch isn't part of this simulator: send the requests one by one.", 501);

  const special = unbound(org, method, path, body);
  if (special) return special;

  const header = (name: string) => Object.entries(headers).find(([k]) => k.toLowerCase() === name.toLowerCase())?.[1];
  const prefer = header("Prefer") ?? "";
  const annotate = /include-annotations\s*=\s*"?[^"]*(\*|FormattedValue|OData\.Community)/i.test(prefer);
  const representation = /return=representation/i.test(prefer);

  const m = /^(\w+)(?:\(([^)]*)\))?((?:\/[^/]+)*)$/.exec(path) ?? fail(`Resource not found for the segment '${path}'.`, 404, "0x8006088a");
  const [, set, key, tail] = m;
  const table = [...org.tables.values()].find((t) => t.set === set) ?? segmentError(org, set);
  const rest = tail ? tail.slice(1).split("/") : [];

  if (key === undefined) {
    if (rest[0] === "$count" && method === "GET") return json(org.readable(table).length);
    if (rest.length) fail(`Resource not found for the segment '${rest[0]}'.`, 404, "0x8006088a");
    if (method === "GET") return list(org, table, options(search), annotate, prefer);
    if (method === "POST") {
      const id = createDeep(org, table, parseBody(body));
      const location = { "OData-EntityId": entityUrl(table, id) };
      if (!representation) return noContent(location);
      const r = json({ "@odata.context": `${ORG_URL}${API}/$metadata#${table.set}/$entity`, ...toJson(org, table, org.find(table.name, id)!, shapeOf(org, table, options(search)), annotate) }, 201);
      return { ...r, headers: { ...r.headers, ...location } };
    }
    return fail(`The requested resource does not support http method '${method}'. To ${method === "DELETE" ? "delete" : "change"} a record, put its id in the URL: ${table.set}(<id>).`, 405, "0x8006088a");
  }

  if (rest.length) return nested(org, table, key, rest, method, body, search, annotate);
  if (method === "GET") {
    const rec = mustFind(org, table, key);
    if (header("If-None-Match") === etag(rec)) return { status: 304, headers: {}, body: null };
    return json({ "@odata.context": `${ORG_URL}${API}/$metadata#${table.set}/$entity`, ...toJson(org, table, rec, shapeOf(org, table, options(search)), annotate) });
  }
  if (method === "PATCH") {
    const { id, values: keyValues } = idOf(org, table, key);
    const existing = id === null ? null : org.find(table.name, id);
    const ifMatch = header("If-Match");
    if (existing && header("If-None-Match") === "*") fail("A record with matching key values already exists.", 412, "0x80040237");
    if (!existing && ifMatch !== undefined) org.notFound(table, key);
    if (existing && ifMatch !== undefined && ifMatch !== "*" && ifMatch !== etag(existing)) fail("The version of the existing record doesn't match the RowVersion property provided.", 412, "0x80060882");
    let saved: string;
    if (existing) {
      saved = id!;
      org.request(() => org.update(table.name, id!, readBody(org, table, parseBody(body)).values));
    } else saved = org.request(() => createDeep(org, table, { ...parseBody(body), ...(keyValues as Record<string, unknown>), ...(id ? { [table.id]: id } : {}) }));
    const location = { "OData-EntityId": entityUrl(table, saved) };
    if (!representation) return noContent(location);
    return json(toJson(org, table, org.find(table.name, saved)!, shapeOf(org, table, options(search)), annotate), existing ? 200 : 201);
  }
  if (method === "DELETE") {
    const { id } = idOf(org, table, key);
    org.delete(table.name, id ?? org.notFound(table, key));
    return noContent();
  }
  return fail(`The requested resource does not support http method '${method}'. Use PATCH to change a record and POST ${table.set} to create one.`, 405, "0x8006088a");
}

function list(org: Org, table: Table, opts: Map<string, string>, annotate: boolean, prefer: string): HttpResponse {
  const context = `${ORG_URL}${API}/$metadata#${table.set}`;
  const fetchXml = opts.get("fetchXml");
  if (fetchXml) {
    const r = runFetch(org, fetchXml);
    if (r.table !== table) fail(`The FetchXML reads '${r.table.name}', but the URL says '${table.set}'.`, 400);
    return json({
      "@odata.context": context,
      value: r.rows.map((row) => {
        const out: Record<string, unknown> = row.id ? { [table.id]: row.id } : {};
        for (const [name, cell] of row.cells) {
          const property = cell.column.type === "lookup" && cell.column.name === name ? `_${name}_value` : name;
          if (annotate && cell.value !== null && !["text", "memo", "id"].includes(cell.column.type)) out[`${property}@OData.Community.Display.V1.FormattedValue`] = org.display(cell.column, cell.value);
          out[property] = sortableRaw(cell.value);
        }
        return out;
      }),
    });
  }
  const readable = org.readable(table);
  const applied = opts.get("$apply");
  if (applied !== undefined) return json({ "@odata.context": context, value: apply(org, table, readable, applied) });
  const shape = shapeOf(org, table, opts);
  const counted = opts.get("$count") === "true" ? { "@odata.count": query(org, table, readable, new Map([...opts].filter(([k]) => k === "$filter"))).length } : {};
  let rows = query(org, table, readable, opts);
  const size = Number(/odata\.maxpagesize=(\d+)/.exec(prefer)?.[1] ?? 5000);
  const next = rows.length > size ? { "@odata.nextLink": `${ORG_URL}${API}/${table.set}?$skiptoken=2 (not followed by this simulator)` } : {};
  rows = rows.slice(0, size);
  return json({ "@odata.context": context, ...counted, value: rows.map((r) => toJson(org, table, r, shape, annotate)), ...next });
}

/** accounts(id)/name, accounts(id)/primarycontactid, accounts(id)/contact_customer_accounts/$ref, leads(id)/Microsoft.Dynamics.CRM.QualifyLead */
function nested(org: Org, table: Table, key: string, rest: string[], method: string, body: string | null, search: string, annotate: boolean): HttpResponse {
  const rec = mustFind(org, table, key);
  const id = String(rec[table.id]);
  const [name, second] = rest;

  if (name === "Microsoft.Dynamics.CRM.QualifyLead" && table.name === "lead") {
    if (method !== "POST") fail("QualifyLead is an action: call it with POST.", 405);
    const made = org.qualify(id);
    return json({ value: (["account", "contact", "opportunity"] as const).map((t) => ({ "@odata.type": `#Microsoft.Dynamics.CRM.${t}`, [org.table(t).id]: made[t] })) });
  }

  const single = navigations(table).find((n) => n.nav === name);
  const rel = org.relationships.find((r) => r.name === name && r.parent === table.name);
  const linked = () => {
    const url = parseBody(body)["@odata.id"];
    const target = resolve(org, typeof url === "string" ? url : fail('The body must have "@odata.id" with the URL of the record.', 400, "0x80048d19"));
    return { target, rec: mustFind(org, target.table, target.key) };
  };
  const refId = /^\$ref$/.test(second ?? "");

  if (single && refId) {
    if (method === "DELETE") org.update(table.name, id, { [single.column]: null });
    else if (method === "PUT") {
      const { target, rec: other } = linked();
      org.update(table.name, id, { [single.column]: { table: target.table.name, id: String(other[target.table.id]) } });
    } else fail(`Use PUT or DELETE with ${name}/$ref.`, 405);
    return noContent();
  }
  if (rel && refId) {
    if (method !== "POST") fail(`Use POST with ${name}/$ref.`, 405);
    const { target, rec: other } = linked();
    if (target.table.name !== rel.child) fail(`${name} links ${rel.child} records.`, 400);
    org.update(rel.child, String(other[target.table.id]), { [rel.column]: { table: table.name, id } });
    return noContent();
  }
  if (second) fail(`Resource not found for the segment '${second}'.`, 404, "0x8006088a");
  if (single && method === "GET") {
    const ref = rec[single.column];
    if (!isRef(ref)) return noContent();
    const target = org.table(ref.table);
    return json(toJson(org, target, org.retrieve(ref.table, ref.id), shapeOf(org, target, options(search)), annotate));
  }
  if (rel && method === "GET") {
    const child = org.table(rel.child);
    const opts = options(search);
    const children = org.readable(child).filter((r) => isRef(r[rel.column]) && (r[rel.column] as Ref).id === id);
    return json({ "@odata.context": `${ORG_URL}${API}/$metadata#${child.set}`, value: query(org, child, children, opts).map((r) => toJson(org, child, r, shapeOf(org, child, opts), annotate)) });
  }
  const column = property(table, name);
  if (method === "GET") return json({ "@odata.context": `${ORG_URL}${API}/$metadata#${table.set}(${id})/${name}`, value: sortableRaw(rec[column.name]) });
  if (method === "PUT") org.update(table.name, id, { [column.name]: (parseBody(body).value ?? null) as Val });
  else if (method === "DELETE") org.update(table.name, id, { [column.name]: null });
  else fail(`The requested resource does not support http method '${method}'.`, 405, "0x8006088a");
  return noContent();
}
