/** Runs FetchXML against the simulated environment: filters, link-entities, sorting, paging and aggregates. */
import type { Column, Table } from "./metadata";
import { cleanId, CrmError, fail, isRef, type Org, type Rec, type Val } from "./org";
import { parseXml, type XmlNode } from "./xml";

export type FetchCell = { value: Val; column: Column };
export type FetchRow = { id: string; cells: Map<string, FetchCell> };
export type FetchResult = { table: Table; columns: string[]; rows: FetchRow[]; more: boolean };

/** Result rows as a user sees them. */
export const fetchText = (org: Org, r: FetchResult): string[][] =>
  r.rows.map((row) =>
    r.columns.map((c) => {
      const cell = row.cells.get(c);
      return cell ? org.display(cell.column, cell.value) : "";
    }),
  );

// ── Conditions ──────────────────────────────────────────────────────────────

const day = (iso: string) => iso.slice(0, 10);
const shift = (iso: string, days: number) => new Date(Date.parse(iso) + days * 86_400_000).toISOString();
const shiftMonths = (iso: string, months: number) => {
  const d = new Date(iso);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString();
};

/** A value ready to compare: lookups by id, text in lower case. */
const comparable = (v: Val | undefined): string | number | null => {
  if (v === null || v === undefined) return null;
  if (isRef(v)) return v.id;
  if (typeof v === "boolean") return v ? 1 : 0;
  return typeof v === "string" ? v.toLowerCase() : v;
};

const likeRegex = (pattern: string) =>
  new RegExp(
    `^${pattern
      .replace(/[.*+?^${}()|\\]/g, "\\$&")
      .replace(/%/g, "[\\s\\S]*")
      .replace(/_/g, "[\\s\\S]")}$`,
    "i",
  );

/** Reads a FetchXML value the way the column stores it. */
function operand(org: Org, table: Table, column: Column, raw: string): string | number | null {
  if (column.type === "lookup" || column.type === "id") return cleanId(raw);
  if (column.type === "bool") {
    if (!/^(0|1|true|false)$/i.test(raw)) fail(`The value '${raw}' of the condition on '${column.name}' is not a Boolean: use 1 or 0.`);
    return /^(1|true)$/i.test(raw) ? 1 : 0;
  }
  if (["int", "decimal", "money", "choice", "state", "status"].includes(column.type)) {
    const n = Number(raw);
    if (raw.trim() === "" || Number.isNaN(n)) fail(`An exception System.FormatException was thrown while trying to convert input value '${raw}' to attribute '${table.name}.${column.name}'. Expected a number${column.options ? `: ${column.options.map((o) => `${o.value} (${o.label})`).join(", ")}` : ""}.`, 400, "0x80040203");
    return n;
  }
  if (column.type === "datetime") return comparable(org.coerce(table, column, raw));
  return raw.toLowerCase();
}

/** Evaluates one condition; also used by views and by the Web API's query functions. */
export function testCondition(org: Org, table: Table, column: Column, value: Val | undefined, op: string, args: string[]): boolean {
  const v = comparable(value);
  const one = () => operand(org, table, column, args[0] ?? fail(`The operator '${op}' on '${column.name}' needs a value.`));
  const text = () => String(isRef(value) ? org.nameOf(value) : (value ?? ""));
  const now = org.now();
  const n = () => Number(args[0] ?? 0);
  const between = (from: string, to: string) => typeof value === "string" && value >= from && value <= to;
  switch (op) {
    case "eq":
      return v !== null && v === one();
    case "ne":
    case "neq":
      return v !== one();
    case "gt":
    case "ge":
    case "lt":
    case "le": {
      const w = one();
      if (v === null || w === null) return false;
      return op === "gt" ? v > w : op === "ge" ? v >= w : op === "lt" ? v < w : v <= w;
    }
    case "like":
      return v !== null && likeRegex(args[0] ?? "").test(text());
    case "not-like":
      return !likeRegex(args[0] ?? "").test(text());
    case "begins-with":
      return text().toLowerCase().startsWith((args[0] ?? "").toLowerCase()) && v !== null;
    case "not-begin-with":
      return !text().toLowerCase().startsWith((args[0] ?? "").toLowerCase());
    case "ends-with":
      return text().toLowerCase().endsWith((args[0] ?? "").toLowerCase()) && v !== null;
    case "not-end-with":
      return !text().toLowerCase().endsWith((args[0] ?? "").toLowerCase());
    case "in":
      return v !== null && args.some((a) => operand(org, table, column, a) === v);
    case "not-in":
      return !args.some((a) => operand(org, table, column, a) === v);
    case "null":
      return v === null || v === "";
    case "not-null":
      return v !== null && v !== "";
    case "between":
    case "not-between": {
      if (args.length !== 2) fail(`The operator '${op}' needs two <value> elements.`);
      const [a, b] = args.map((x) => operand(org, table, column, x));
      const inside = v !== null && a !== null && b !== null && v >= a && v <= b;
      return op === "between" ? inside : !inside;
    }
    case "eq-userid":
      return v === org.actingUser();
    case "ne-userid":
      return v !== org.actingUser();
    case "eq-businessid":
      return v === org.businessUnitOf(org.actingUser());
    case "eq-userteams":
      return typeof v === "string" && org.teamsOf(org.actingUser()).includes(v);
    case "today":
      return typeof value === "string" && day(value) === day(now);
    case "yesterday":
      return typeof value === "string" && day(value) === day(shift(now, -1));
    case "tomorrow":
      return typeof value === "string" && day(value) === day(shift(now, 1));
    case "on":
      return typeof value === "string" && day(value) === args[0]?.slice(0, 10);
    case "on-or-before":
      return typeof value === "string" && day(value) <= (args[0] ?? "").slice(0, 10);
    case "on-or-after":
      return typeof value === "string" && day(value) >= (args[0] ?? "").slice(0, 10);
    case "this-month":
      return typeof value === "string" && value.slice(0, 7) === now.slice(0, 7);
    case "last-month":
      return typeof value === "string" && value.slice(0, 7) === shiftMonths(`${now.slice(0, 7)}-01T00:00:00Z`, -1).slice(0, 7);
    case "next-month":
      return typeof value === "string" && value.slice(0, 7) === shiftMonths(`${now.slice(0, 7)}-01T00:00:00Z`, 1).slice(0, 7);
    case "this-year":
      return typeof value === "string" && value.slice(0, 4) === now.slice(0, 4);
    case "last-x-days":
      return between(`${day(shift(now, -n()))}T00:00:00Z`, now);
    case "next-x-days":
      return between(now, `${day(shift(now, n()))}T23:59:59Z`);
    case "last-x-months":
      return between(shiftMonths(now, -n()), now);
    case "next-x-months":
      return between(now, shiftMonths(now, n()));
    case "olderthan-x-days":
      return typeof value === "string" && value < shift(now, -n());
    case "olderthan-x-months":
      return typeof value === "string" && value < shiftMonths(now, -n());
    default:
      return fail(`The operator '${op}' isn't valid, or this simulator doesn't know it.`);
  }
}

// ── The query ───────────────────────────────────────────────────────────────

/** One result row while it is being built: alias → record (null: an outer join that found nothing). */
type Joined = Map<string, Rec | null>;
type Source = { alias: string; table: Table; node: XmlNode; main: boolean };
const MAIN = "";

const KNOWN: Record<string, string[]> = {
  fetch: ["version", "top", "count", "page", "distinct", "aggregate", "mapping", "returntotalrecordcount", "no-lock", "output-format", "paging-cookie", "latematerialize"],
  entity: ["name"],
  attribute: ["name", "alias", "aggregate", "groupby", "dategrouping", "distinct"],
  "all-attributes": [],
  order: ["attribute", "alias", "descending", "entityname"],
  filter: ["type", "hint"],
  condition: ["attribute", "operator", "value", "entityname", "valueof"],
  value: [],
  "link-entity": ["name", "from", "to", "alias", "link-type", "visible", "intersect"],
};

function validate(node: XmlNode) {
  const known = KNOWN[node.name];
  if (!known) fail(`Invalid FetchXML: unknown element <${node.name}>.`, 400, "0x80040201");
  for (const a of Object.keys(node.attrs)) if (!known.includes(a)) fail(`Invalid FetchXML: the '${a}' attribute is not declared on <${node.name}>.`, 400, "0x80040201");
  for (const c of node.children) validate(c);
}

const yes = (s: string | undefined) => s === "true" || s === "1";
const kids = (n: XmlNode, name: string) => n.children.filter((c) => c.name === name);
const need = (n: XmlNode, attr: string) => n.attrs[attr] || fail(`Invalid FetchXML: <${n.name}> needs the "${attr}" attribute.`, 400, "0x80040201");

/** FetchXML only knows logical names: "account", not "accounts" or "Account". */
const logical = (org: Org, name: string): Table => org.tables.get(name) ?? fail(`The entity with a name = '${name}' was not found in the MetadataCache.`, 404, "0x80041102");

function matches(org: Org, filter: XmlNode, row: Joined, source: Source, sources: Map<string, Source>): boolean {
  const tests = filter.children.map((node) => {
    if (node.name === "filter") return () => matches(org, node, row, source, sources);
    if (node.name !== "condition") return fail(`Invalid FetchXML: <${node.name}> can't be inside <filter>.`);
    const entity = node.attrs.entityname;
    const from = entity === undefined ? source : (sources.get(entity) ?? fail(`The entityname '${entity}' of a condition matches no link-entity alias.`));
    const column = org.column(from.table, need(node, "attribute"));
    const op = need(node, "operator");
    return () => {
      const rec = row.get(from.alias);
      if (node.attrs.valueof) return testCondition(org, from.table, column, rec?.[column.name], op, [String(comparable(rec?.[node.attrs.valueof]) ?? "")]);
      const values = kids(node, "value").map((v) => v.text.trim());
      return testCondition(org, from.table, column, rec?.[column.name], op, node.attrs.value !== undefined ? [node.attrs.value, ...values] : values);
    };
  });
  return (filter.attrs.type ?? "and") === "or" ? tests.length === 0 || tests.some((t) => t()) : tests.every((t) => t());
}

/** How a value sorts: choices by label, lookups by name. */
const sortKey = (org: Org, column: Column, value: Val | undefined): string | number | null => {
  if (isRef(value)) return org.nameOf(value).toLowerCase();
  if (column.type === "choice" || column.type === "status" || column.type === "state") return value === null || value === undefined ? null : org.display(column, value).toLowerCase();
  return comparable(value);
};
const compare = (a: string | number | null, b: string | number | null) => (a === b ? 0 : a === null ? -1 : b === null ? 1 : typeof a === "string" && typeof b === "string" ? a.localeCompare(b, "en") : a < b ? -1 : 1);

export function runFetch(org: Org, xml: string): FetchResult {
  const fetch = parseXml(xml);
  if (fetch.name !== "fetch") fail(`Invalid FetchXML: the root element must be <fetch>, not <${fetch.name}>.`, 400, "0x80040201");
  validate(fetch);
  const entity = kids(fetch, "entity")[0] ?? fail("Invalid FetchXML: <fetch> needs an <entity>.", 400, "0x80040201");
  const aggregate = yes(fetch.attrs.aggregate);

  const main: Source = { alias: MAIN, table: logical(org, need(entity, "name")), node: entity, main: true };
  const sources = new Map<string, Source>([[MAIN, main]]);
  let rows: Joined[] = org.readable(main.table).map((r) => new Map([[MAIN, r]]));

  // Joins, outermost first. A filter inside a link-entity belongs to the join itself.
  let auto = 0;
  const joinAll = (parent: Source) => {
    for (const node of kids(parent.node, "link-entity")) {
      const table = logical(org, need(node, "name"));
      const alias = node.attrs.alias ?? `${table.name}${++auto}`;
      if (sources.has(alias)) fail(`Invalid FetchXML: the alias '${alias}' is used twice.`);
      const source: Source = { alias, table, node, main: false };
      sources.set(alias, source);
      const from = org.column(table, need(node, "from"));
      const to = org.column(parent.table, need(node, "to"));
      const type = node.attrs["link-type"] ?? "inner";
      if (!["inner", "outer", "exists", "in", "matchfirstrowusingcrossapply"].includes(type)) fail(`The link-type '${type}' isn't valid, or this simulator doesn't know it.`);
      const candidates = org.readable(table);
      const next: Joined[] = [];
      for (const row of rows) {
        const key = comparable(row.get(parent.alias)?.[to.name]);
        const hits =
          key === null
            ? []
            : candidates.filter((r) => comparable(r[from.name]) === key && kids(node, "filter").every((f) => matches(org, f, new Map([...row, [alias, r]]), source, sources)));
        if (type === "exists" || type === "in" || type === "matchfirstrowusingcrossapply") {
          if (hits.length) next.push(new Map([...row, [alias, type === "matchfirstrowusingcrossapply" ? hits[0] : null]]));
        } else if (hits.length) for (const h of hits) next.push(new Map([...row, [alias, h]]));
        else if (type === "outer") next.push(new Map([...row, [alias, null]]));
      }
      rows = next;
      joinAll(source);
    }
  };
  joinAll(main);
  const filters = kids(entity, "filter");
  // Conditions are read even when there are no rows, so mistakes always show up.
  for (const f of filters) matches(org, f, new Map(), main, sources);
  rows = rows.filter((row) => filters.every((f) => matches(org, f, row, main, sources)));

  // What to return, in document order.
  type Output = { key: string; source: Source; column: Column; node: XmlNode };
  const outputs: Output[] = [];
  const collect = (source: Source) => {
    for (const node of source.node.children) {
      const key = (name: string) => (source.main ? name : `${source.alias}.${name}`);
      if (node.name === "attribute") {
        const column = org.column(source.table, need(node, "name"));
        if (aggregate && !node.attrs.alias) fail(`Invalid FetchXML: in an aggregate query every <attribute> needs an alias (${column.name}).`);
        if (aggregate && !node.attrs.aggregate && !yes(node.attrs.groupby)) fail(`Invalid FetchXML: in an aggregate query '${column.name}' needs either aggregate or groupby="true".`);
        outputs.push({ key: node.attrs.alias ?? key(column.name), source, column, node });
      } else if (node.name === "all-attributes")
        for (const column of Object.values(source.table.columns)) outputs.push({ key: key(column.name), source, column, node });
      else if (node.name === "link-entity") {
        const linked = [...sources.values()].find((s) => s.node === node);
        if (linked) collect(linked);
      }
    }
  };
  collect(main);
  if (!outputs.length) outputs.push({ key: main.table.id, source: main, column: main.table.columns[main.table.id], node: entity });

  const number = (column: Column, name: string): Column => ({ ...column, name, type: column.type === "money" ? "money" : "decimal", options: undefined });
  let result: FetchRow[];
  if (aggregate) {
    const groups = new Map<string, { members: Joined[] }>();
    const by = outputs.filter((o) => yes(o.node.attrs.groupby));
    const groupValue = (o: Output, row: Joined): Val => {
      const value = row.get(o.source.alias)?.[o.column.name] ?? null;
      const unit = o.node.attrs.dategrouping;
      if (!unit || typeof value !== "string") return value;
      const month = Number(value.slice(5, 7));
      if (unit === "year") return Number(value.slice(0, 4));
      if (unit === "quarter") return Math.ceil(month / 3);
      if (unit === "month") return month;
      if (unit === "day") return Number(value.slice(8, 10));
      return fail(`The dategrouping '${unit}' isn't supported by this simulator.`);
    };
    for (const row of rows) {
      const k = JSON.stringify(by.map((o) => comparable(groupValue(o, row))));
      const group = groups.get(k);
      if (group) group.members.push(row);
      else groups.set(k, { members: [row] });
    }
    if (!by.length && !groups.size) groups.set("", { members: [] });
    result = [...groups.values()].map(({ members }) => {
      const cells = new Map<string, FetchCell>();
      for (const o of outputs) {
        if (yes(o.node.attrs.groupby)) {
          const value = members.length ? groupValue(o, members[0]) : null;
          cells.set(o.key, { value, column: o.node.attrs.dategrouping ? number({ ...o.column, type: "int" }, o.key) : o.column });
          continue;
        }
        const values = members.map((m) => m.get(o.source.alias)?.[o.column.name] ?? null).filter((v) => v !== null);
        const nums = values.filter((v): v is number => typeof v === "number");
        const kind = o.node.attrs.aggregate;
        const sum = nums.reduce((a, b) => a + b, 0);
        const ordered = [...values].sort((a, b) => compare(comparable(a), comparable(b)));
        let value: Val;
        let column = number(o.column, o.key);
        if (kind === "count") [value, column] = [members.length, number({ ...o.column, type: "int" }, o.key)];
        else if (kind === "countcolumn")
          [value, column] = [yes(o.node.attrs.distinct) ? new Set(values.map((v) => comparable(v))).size : values.length, number({ ...o.column, type: "int" }, o.key)];
        else if (kind === "sum") value = nums.length ? sum : null;
        else if (kind === "avg") value = nums.length ? Math.round((sum / nums.length) * 100) / 100 : null;
        else if (kind === "min" || kind === "max") [value, column] = [ordered.length ? ordered[kind === "min" ? 0 : ordered.length - 1] : null, o.column];
        else return fail(`The aggregate '${kind}' isn't valid: use count, countcolumn, sum, avg, min or max.`);
        cells.set(o.key, { value, column });
      }
      return { id: "", cells };
    });
    const orders = kids(entity, "order").map((node) => {
      const key = node.attrs.alias ?? fail("In an aggregate query <order> sorts by alias, not by attribute.");
      if (!outputs.some((o) => o.key === key)) fail(`<order> refers to the alias '${key}', which the query doesn't have.`);
      return { key, desc: yes(node.attrs.descending) };
    });
    result.sort((a, b) => {
      for (const { key, desc } of orders) {
        const [x, y] = [a.cells.get(key)!, b.cells.get(key)!];
        const c = compare(sortKey(org, x.column, x.value), sortKey(org, y.column, y.value));
        if (c) return desc ? -c : c;
      }
      return 0;
    });
  } else {
    const orders: { source: Source; column: Column; desc: boolean }[] = [];
    for (const source of sources.values())
      for (const node of kids(source.node, "order")) {
        const from = node.attrs.entityname === undefined ? source : (sources.get(node.attrs.entityname) ?? fail(`The entityname '${node.attrs.entityname}' of <order> matches no alias.`));
        orders.push({ source: from, column: org.column(from.table, need(node, "attribute")), desc: yes(node.attrs.descending) });
      }
    rows.sort((a, b) => {
      for (const { source, column, desc } of orders) {
        const c = compare(sortKey(org, column, a.get(source.alias)?.[column.name]), sortKey(org, column, b.get(source.alias)?.[column.name]));
        if (c) return desc ? -c : c;
      }
      return 0;
    });
    result = rows.map((row) => ({
      id: String(row.get(MAIN)?.[main.table.id] ?? ""),
      cells: new Map(outputs.map((o) => [o.key, { value: row.get(o.source.alias)?.[o.column.name] ?? null, column: o.column }])),
    }));
    if (yes(fetch.attrs.distinct)) {
      const seen = new Set<string>();
      result = result.filter((r) => {
        const k = JSON.stringify([...r.cells.values()].map((c) => comparable(c.value)));
        return !seen.has(k) && Boolean(seen.add(k));
      });
    }
  }

  const whole = (name: string) => {
    const raw = fetch.attrs[name];
    if (raw === undefined) return null;
    const n = Number(raw);
    return Number.isInteger(n) && n > 0 ? n : fail(`Invalid FetchXML: ${name}="${raw}" must be a whole number above zero.`);
  };
  const [top, count, page] = [whole("top"), whole("count"), whole("page")];
  if (top !== null && (count !== null || page !== null)) throw new CrmError("The Top.PageInfo combination isn't allowed: use either top or count and page.", 400, "0x80040203");
  let more = false;
  if (top !== null) result = result.slice(0, top);
  else if (count !== null) {
    const start = ((page ?? 1) - 1) * count;
    more = result.length > start + count;
    result = result.slice(start, start + count);
  }
  return { table: main.table, columns: outputs.map((o) => o.key), rows: result, more };
}
