/**
 * Plug-ins for the simulator: JavaScript with the names of the C# SDK (Entity, IOrganizationService,
 * IPluginExecutionContext), so what learners write reads like a real plug-in.
 *
 *   plugin("CheckCredit", (context, service, trace, systemService) => {
 *     const target = context.InputParameters["Target"];
 *     if (target.GetAttributeValue("creditlimit")?.Value > 100000) throw new InvalidPluginExecutionException("Too much");
 *   });
 */
import { runFetch, testCondition } from "./fetchxml";
import type { Column } from "./metadata";
import { CrmError, fail, isRef, STAGE_NAMES, type Org, type PluginContext, type Rec, type Val } from "./org";

/** Network, storage and page globals are hidden from learners' code. */
export const HIDDEN = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "postMessage", "process", "require", "self", "globalThis"];

export class InvalidPluginExecutionException extends Error {
  name = "InvalidPluginExecutionException";
}
export class OptionSetValue {
  constructor(public Value: number) {}
}
export class Money {
  constructor(public Value: number) {}
}
export class AliasedValue {
  constructor(public Value: unknown) {}
}
export class EntityReference {
  Name = "";
  constructor(
    public LogicalName: string,
    public Id: string,
  ) {}
}
export class ColumnSet {
  AllColumns = false;
  Columns: string[];
  constructor(...columns: (string | boolean)[]) {
    this.AllColumns = columns[0] === true;
    this.Columns = columns.filter((c): c is string => typeof c === "string");
  }
  AddColumns(...columns: string[]) {
    this.Columns.push(...columns);
  }
}
export class FetchExpression {
  constructor(public Query: string) {}
}

const OPERATORS: Record<string, string> = {
  Equal: "eq", NotEqual: "ne", GreaterThan: "gt", GreaterEqual: "ge", LessThan: "lt", LessEqual: "le", Like: "like", NotLike: "not-like", In: "in", NotIn: "not-in",
  Null: "null", NotNull: "not-null", BeginsWith: "begins-with", EndsWith: "ends-with", Between: "between", EqualUserId: "eq-userid", Today: "today", ThisMonth: "this-month", LastXDays: "last-x-days",
};
export const ConditionOperator = Object.fromEntries(Object.keys(OPERATORS).map((k) => [k, k]));
export const OrderType = { Ascending: 0, Descending: 1 };
export const LogicalOperator = { And: "and", Or: "or" };

type Condition = { column: string; op: string; values: unknown[] };
export class QueryExpression {
  ColumnSet = new ColumnSet();
  TopCount: number | null = null;
  Orders: { column: string; desc: boolean }[] = [];
  Criteria = {
    FilterOperator: "and",
    Conditions: [] as Condition[],
    AddCondition(column: string, op: string, ...values: unknown[]) {
      this.Conditions.push({ column, op, values: values.flat() });
    },
  };
  constructor(public EntityName: string) {}
  AddOrder(column: string, type: number) {
    this.Orders.push({ column, desc: type === OrderType.Descending });
  }
}

// ── Values ──────────────────────────────────────────────────────────────────

function wrap(org: Org, column: Column | undefined, value: Val | undefined): unknown {
  if (value === null || value === undefined) return null;
  if (isRef(value)) {
    const ref = new EntityReference(value.table, value.id);
    ref.Name = org.nameOf(value);
    return ref;
  }
  if (column?.type === "choice" || column?.type === "state" || column?.type === "status") return new OptionSetValue(Number(value));
  if (column?.type === "money") return new Money(Number(value));
  if (column?.type === "datetime") return new Date(String(value));
  return value;
}

function unwrap(value: unknown, column: Column | undefined): Val {
  if (value === null || value === undefined) return null;
  if (value instanceof OptionSetValue || value instanceof Money) return value.Value;
  if (value instanceof EntityReference) return { table: value.LogicalName, id: value.Id };
  if (value instanceof AliasedValue) return unwrap(value.Value, column);
  if (value instanceof Date) return value.toISOString().replace(/\.\d+Z$/, "Z");
  const kind = column?.type;
  // The real SDK throws an InvalidCastException here; it's the most common beginner's mistake.
  if (typeof value === "number" && (kind === "choice" || kind === "state" || kind === "status")) fail(`Incorrect attribute value type System.Int32: column '${column!.name}' needs new OptionSetValue(${value}).`, 400, "0x80040203");
  if (typeof value === "number" && kind === "money") fail(`Incorrect attribute value type System.Decimal: column '${column!.name}' needs new Money(${value}).`, 400, "0x80040203");
  if (typeof value === "string" && kind === "lookup") fail(`Incorrect attribute value type System.String: column '${column!.name}' needs new EntityReference(table, id).`, 400, "0x80040203");
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  return fail(`The value of '${column?.name}' has an unsupported type.`);
}

const MISSING = "The given key was not present in the dictionary.";
const isKey = (p: string | symbol): p is string => typeof p === "string" && /^[a-z][a-z0-9_.]*$/.test(p) && p !== "then" && p !== "constructor";

/** A dictionary with the C# habits: an unknown key throws, Contains() checks first. */
function dictionary(get: (key: string) => unknown, has: (key: string) => boolean, set?: (key: string, value: unknown) => void, remove?: (key: string) => void): unknown {
  return new Proxy(
    {},
    {
      get(_, p) {
        if (typeof p !== "string") return undefined;
        if (p === "Contains" || p === "ContainsKey") return (key: string) => has(key);
        if (p === "Add") return (key: string, value: unknown) => set?.(key, value);
        if (p === "Remove") return (key: string) => remove?.(key);
        if (p === "then" || p === "toJSON") return undefined;
        if (!has(p)) throw new Error(`KeyNotFoundException: ${MISSING} ("${p}")`);
        return get(p);
      },
      has: (_, p) => typeof p === "string" && has(p),
      set(_, p, value) {
        if (typeof p === "string") set?.(p, value);
        return true;
      },
    },
  );
}

/** The raw record behind an Entity (a Proxy hides it from plug-in code). */
const RAW = Symbol("raw");
type EntityLike = { LogicalName: string; Id: string; [RAW]: Rec };

function makeEntity(org: Org, logicalName: string, id: string, rec: Rec, extra: Record<string, unknown> = {}): EntityLike {
  const table = org.findTable(logicalName);
  const column = (key: string) => table?.columns[key];
  const present = (key: string) => key in extra || (Object.hasOwn(rec, key) && rec[key] !== undefined);
  const read = (key: string) => (key in extra ? extra[key] : wrap(org, column(key), rec[key]));
  const write = (key: string, value: unknown) => {
    if (table && !column(key)) fail(`'${logicalName}' entity doesn't contain attribute with Name = '${key}'.`, 400, "0x80041103");
    rec[key] = unwrap(value, column(key));
  };
  const remove = (key: string) => delete rec[key];
  const attributes = dictionary(read, present, write, remove);
  const own: Record<string | symbol, unknown> = {
    LogicalName: logicalName,
    Id: id,
    [RAW]: rec,
    Attributes: attributes,
    Contains: present,
    GetAttributeValue: (key: string) => (present(key) ? (extra[key] instanceof AliasedValue ? extra[key] : read(key)) : null),
    SetAttributeValue: write,
    ToEntityReference: () => new EntityReference(logicalName, String(own.Id)),
    FormattedValues: dictionary(
      (key) => org.display(column(key)!, rec[key]),
      (key) => Boolean(column(key)) && present(key) && rec[key] !== null,
    ),
  };
  return new Proxy(own, {
    get(target, p) {
      if (p in target) return target[p];
      if (!isKey(p)) return undefined;
      if (!present(p)) throw new Error(`KeyNotFoundException: ${MISSING} ("${p}")`);
      return read(p);
    },
    set(target, p, value) {
      if (p === "Id") target.Id = String(value);
      else if (isKey(p)) write(p, value);
      return true;
    },
    has: (target, p) => p in target || (typeof p === "string" && present(p)),
  }) as unknown as EntityLike;
}

// ── The organization service ────────────────────────────────────────────────

function operandText(value: unknown): string {
  const v = unwrap(value, undefined);
  return isRef(v) ? v.id : String(v);
}

function organizationService(org: Org, as: <T>(work: () => T) => T) {
  const raw = (entity: unknown): EntityLike => {
    const e = entity as EntityLike;
    return e && e[RAW] ? e : fail("An Entity was expected.");
  };
  /** Columns with no value are absent from a retrieved Entity, as in the real SDK. */
  const shaped = (logicalName: string, rec: Rec, columns: ColumnSet) => {
    const table = org.table(logicalName);
    for (const c of columns.Columns) org.column(table, c);
    const keep = columns.AllColumns ? Object.keys(table.columns) : [table.id, ...columns.Columns];
    return makeEntity(org, logicalName, String(rec[table.id]), Object.fromEntries(keep.filter((c) => rec[c] !== null && rec[c] !== undefined).map((c) => [c, rec[c]])));
  };
  return {
    Create: (entity: unknown) => {
      const e = raw(entity);
      return as(() => org.create(e.LogicalName, { ...e[RAW] }));
    },
    Update: (entity: unknown) => {
      const e = raw(entity);
      const table = org.table(e.LogicalName);
      const { [table.id]: key, ...values } = e[RAW];
      as(() => org.update(e.LogicalName, e.Id || String(key ?? ""), values));
    },
    Delete: (logicalName: string, id: string) => as(() => org.delete(logicalName, id)),
    Retrieve: (logicalName: string, id: string, columns: ColumnSet) => {
      if (!(columns instanceof ColumnSet)) fail("Retrieve needs a ColumnSet: new ColumnSet(\"name\").");
      return as(() => shaped(logicalName, org.retrieve(logicalName, id), columns));
    },
    RetrieveMultiple: (query: unknown) =>
      as(() => {
        if (query instanceof FetchExpression) {
          const result = runFetch(org, query.Query);
          const Entities = result.rows.map((row) => {
            const rec: Rec = { [result.table.id]: row.id };
            const extra: Record<string, unknown> = {};
            for (const [key, cell] of row.cells) {
              if (cell.value === null) continue;
              // Linked columns, aliases and aggregates come as AliasedValue.
              if (cell.column.name === key && result.table.columns[key] && !key.includes(".")) rec[key] = cell.value;
              else extra[key] = new AliasedValue(wrap(org, cell.column, cell.value));
            }
            return makeEntity(org, result.table.name, row.id, rec, extra);
          });
          return { Entities, MoreRecords: result.more, TotalRecordCount: Entities.length };
        }
        if (query instanceof QueryExpression) {
          const table = org.table(query.EntityName);
          const tests = query.Criteria.Conditions.map((c) => {
            const column = org.column(table, c.column);
            const op = OPERATORS[c.op] ?? fail(`ConditionOperator.${c.op} isn't known to this simulator.`);
            const values = c.values.map(operandText);
            return (r: Rec) => testCondition(org, table, column, r[column.name], op, values);
          });
          let rows = org.readable(table).filter((r) => (query.Criteria.FilterOperator === "or" ? !tests.length || tests.some((t) => t(r)) : tests.every((t) => t(r))));
          for (const { column, desc } of [...query.Orders].reverse()) {
            const name = org.column(table, column).name;
            const text = (r: Rec) => (isRef(r[name]) ? org.nameOf(r[name]) : r[name]) as string | number | null;
            rows = [...rows].sort((a, b) => {
              const [x, y] = [text(a), text(b)];
              if (x === y) return 0;
              const c = x === null ? -1 : y === null ? 1 : x < y ? -1 : 1;
              return desc ? -c : c;
            });
          }
          if (query.TopCount) rows = rows.slice(0, query.TopCount);
          const Entities = rows.map((r) => shaped(table.name, r, query.ColumnSet));
          return { Entities, MoreRecords: false, TotalRecordCount: Entities.length };
        }
        return fail("RetrieveMultiple needs a QueryExpression or a FetchExpression.");
      }),
  };
}

// ── Running plug-ins ────────────────────────────────────────────────────────

export type PluginFn = (context: unknown, service: unknown, trace: unknown, systemService: unknown) => unknown;

/** Reads plug-in code: every `plugin("Name", fn)` call becomes a plug-in that steps can be registered for. */
export function loadPlugins(org: Org, code: string) {
  const names = ["plugin", "Entity", "EntityReference", "OptionSetValue", "Money", "AliasedValue", "ColumnSet", "FetchExpression", "QueryExpression", "ConditionOperator", "OrderType", "LogicalOperator", "InvalidPluginExecutionException"];
  function Entity(logicalName: string, id = "") {
    return makeEntity(org, logicalName, id, {});
  }
  const plugin = (name: unknown, fn: unknown) => {
    if (typeof name !== "string" || typeof fn !== "function") fail('Write plugin("Name", (context, service, trace) => { … }).');
    org.plugins.set(name as string, fn);
  };
  const values = [plugin, Entity, EntityReference, OptionSetValue, Money, AliasedValue, ColumnSet, FetchExpression, QueryExpression, ConditionOperator, OrderType, LogicalOperator, InvalidPluginExecutionException];
  new Function(...names, ...HIDDEN, `"use strict";\n${code}`)(...values);
}

const parameter = (key: string, value: unknown) =>
  dictionary(
    () => value,
    (k) => k === key && value !== null,
  );

function contextOf(org: Org, c: PluginContext): unknown {
  const target =
    c.message === "Delete" || !c.target ? new EntityReference(c.table, c.id) : makeEntity(org, c.table, c.id, c.target);
  const image = (rec: Rec | null) =>
    dictionary(
      () => makeEntity(org, c.table, c.id, Object.fromEntries(Object.entries(rec ?? {}).filter(([, v]) => v !== null))),
      (k) => k === "image" && rec !== null,
    );
  return {
    MessageName: c.message,
    PrimaryEntityName: c.table,
    PrimaryEntityId: c.id,
    Stage: c.stage,
    StageName: STAGE_NAMES[c.stage],
    Mode: c.mode === "async" ? 1 : 0,
    Depth: c.depth,
    UserId: c.userId,
    InitiatingUserId: c.initiatingUserId,
    BusinessUnitId: org.businessUnitOf(c.userId),
    InputParameters: parameter("Target", target),
    OutputParameters: parameter("id", c.stage === 40 && c.message === "Create" ? c.id : null),
    PreEntityImages: image(c.pre),
    PostEntityImages: image(c.post),
    SharedVariables: dictionary(
      (k) => c.shared.get(k),
      (k) => c.shared.has(k),
      (k, v) => c.shared.set(k, v),
      (k) => c.shared.delete(k),
    ),
    ParentContext: c.parent ? contextOf(org, c.parent) : null,
  };
}

const format = (text: unknown, args: unknown[]) => String(text).replace(/\{(\d+)\}/g, (m, i: string) => (Number(i) in args ? String(args[Number(i)]) : m));

/** Connects the plug-in runtime to an environment. */
export function enablePlugins(org: Org) {
  org.runPlugin = (o, context, trace) => {
    const fn = o.plugins.get(context.plugin) as PluginFn | undefined;
    if (!fn) fail(`Could not load the plug-in type '${context.plugin}'.`, 400, "0x80040256");
    const service = organizationService(o, (work) => work());
    const system = organizationService(o, (work) => o.asSystem(work));
    const tracing = { Trace: (text: unknown, ...args: unknown[]) => trace(format(text, args)) };
    try {
      const result = fn!(contextOf(o, context), service, tracing, system);
      if (result instanceof Promise) {
        result.catch(() => {});
        fail("A plug-in runs synchronously: don't use async or await in it.");
      }
    } catch (e) {
      if (e instanceof CrmError) throw e;
      if (e instanceof InvalidPluginExecutionException) throw new CrmError(e.message || "An error occurred in the plug-in.", 400, "0x80040265");
      throw new CrmError(`Unexpected exception from plug-in (Execute): ${context.plugin}: ${e instanceof Error ? `${e.name === "Error" ? "" : `${e.name}: `}${e.message}` : String(e)}`, 400, "0x80040224");
    }
  };
}
