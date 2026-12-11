/**
 * An open form of the simulated model-driven app and the Client API (formContext) scripts use on it.
 */
import { runFetch } from "./fetchxml";
import type { Column, Option, RequiredLevel, Table } from "./metadata";
import { cleanId, CrmError, fail, isRef, sameValue, type BusinessRule, type Org, type Rec, type RuleAction, type Val } from "./org";

export type HandlerEvent = "onload" | "onsave" | "onchange";
export type Handler = { table: string; event: HandlerEvent; column?: string; fn: string };
export type Level = "ERROR" | "WARNING" | "INFO";
export type SaveResult = { ok: true } | { ok: false; message: string };
type Listener = (context: unknown) => unknown;

/** What a form needs from the app around it. */
export type FormHost = {
  handlers: Handler[];
  /** Calls a function of the loaded form script by name; undefined when there is no such function. */
  script: (path: string) => Listener | undefined;
  /** A script failed. */
  scriptError: (where: string, error: unknown) => void;
  /** A handler returned a promise: the app waits for it. */
  pending: (promise: Promise<unknown>) => void;
  close: () => void;
};

const FORM_ONLY = ["ownerid", "statecode", "statuscode"];

type ControlState = { visible: boolean; disabled: boolean; label: string | null; notes: Map<string, string>; options: Option[] | null; preSearch: Listener[]; filters: { table: string; xml: string }[] };

export class FormSession {
  id: string | null;
  saved: Rec;
  values: Rec;
  /** Form-level notifications by id. */
  notes = new Map<string, { level: Level; text: string }>();
  hiddenTabs = new Set<string>();
  hiddenSections = new Set<string>();
  tabLabels = new Map<string, string>();
  activeTab: string;
  lastSave: SaveResult | null = null;
  private required = new Map<string, RequiredLevel>();
  private submit = new Map<string, "always" | "never" | "dirty">();
  private controls = new Map<string, ControlState>();
  private onChange = new Map<string, Listener[]>();
  private onSave: Listener[] = [];
  private onData: Listener[] = [];
  private loading = false;
  private columns: string[];

  constructor(
    private org: Org,
    readonly table: Table,
    id: string | null,
    private host: FormHost,
  ) {
    this.columns = [...new Set([...table.tabs.flatMap((t) => t.sections.flatMap((s) => s.columns)), ...FORM_ONLY.filter((c) => c in table.columns)])];
    this.id = id;
    this.saved = id ? { ...org.retrieve(table.name, id) } : this.blank();
    this.values = { ...this.saved };
    this.activeTab = table.tabs[0].name;
    for (const c of this.columns) this.control(c);
  }

  private blank(): Rec {
    const rec: Rec = {};
    for (const c of Object.values(this.table.columns)) rec[c.name] = c.type === "bool" ? false : null;
    rec.statecode = 0;
    rec.statuscode = this.table.columns.statuscode?.options?.find((o) => o.state === 0)?.value ?? null;
    if (this.table.columns.ownerid) rec.ownerid = { table: "systemuser", id: this.org.userId };
    return rec;
  }

  // ── State ────────────────────────────────────────────────────────────────

  /** 1 create, 2 update, 3 read-only (no write access), 4 disabled (inactive record). */
  get formType(): 1 | 2 | 3 | 4 {
    if (!this.id) return 1;
    if (this.table.system) return 3;
    const rec = this.org.find(this.table.name, this.id);
    if (rec && !this.org.can(this.org.userId, "write", this.table, rec)) return 3;
    return (this.saved.statecode ?? 0) === 0 ? 2 : 4;
  }

  get title() {
    return this.id ? this.org.recordName(this.table, this.saved) : `New ${this.table.label}`;
  }

  control(name: string): ControlState {
    let c = this.controls.get(name);
    if (!c) {
      c = { visible: true, disabled: Boolean(this.table.columns[name]?.readonly) || name === "statecode", label: null, notes: new Map(), options: null, preSearch: [], filters: [] };
      this.controls.set(name, c);
    }
    return c;
  }

  onForm(name: string) {
    return this.columns.includes(name);
  }

  requiredLevel(name: string): RequiredLevel {
    return this.required.get(name) ?? this.table.columns[name]?.required ?? "none";
  }

  disabled(name: string) {
    return this.formType > 2 || Boolean(this.table.columns[name]?.readonly) || this.control(name).disabled || !this.org.columnAllowed(this.table.name, name, "update", this.org.userId);
  }

  visible(name: string) {
    if (!this.control(name).visible) return false;
    const places = this.table.tabs.flatMap((t) => t.sections.map((s) => ({ t, s }))).filter(({ s }) => s.columns.includes(name));
    return places.length === 0 || places.some(({ t, s }) => !this.hiddenTabs.has(t.name) && !this.hiddenSections.has(`${t.name}/${s.name}`));
  }

  options(column: Column): Option[] {
    const all = this.control(column.name).options ?? column.options ?? [];
    return column.type === "status" ? all.filter((o) => o.state === (this.values.statecode ?? 0)) : all;
  }

  dirtyColumns() {
    return this.columns.filter((c) => !sameValue(this.values[c], this.saved[c]));
  }
  get dirty() {
    return this.dirtyColumns().length > 0;
  }

  // ── Events ───────────────────────────────────────────────────────────────

  private run(where: string, fn: Listener | undefined, context: unknown) {
    if (!fn) return this.host.scriptError(where, new Error(`Unable to find the function: check its name and that the web resource is loaded.`));
    try {
      const result = fn(context);
      if (result instanceof Promise) this.host.pending(result.catch((e) => this.host.scriptError(where, e)));
    } catch (e) {
      this.host.scriptError(where, e);
    }
  }

  private fire(event: HandlerEvent, column: string | undefined, source: unknown, args: unknown = null, listeners: Listener[] = []) {
    let depth = 0;
    const shared = new Map<string, unknown>();
    const context = () => ({
      getFormContext: () => this.formContext,
      getEventSource: () => source,
      getEventArgs: () => args,
      getDepth: () => ++depth,
      getSharedVariable: (k: string) => shared.get(k),
      setSharedVariable: (k: string, v: unknown) => void shared.set(k, v),
    });
    for (const h of this.host.handlers.filter((x) => x.table === this.table.name && x.event === event && (event !== "onchange" || x.column === column))) this.run(`${event} · ${h.fn}`, this.host.script(h.fn), context());
    for (const l of [...listeners]) this.run(event, l, context());
  }

  load() {
    this.loading = true;
    this.applyRules(true);
    this.fire("onload", undefined, this.formContext.data.entity);
    this.loading = false;
  }

  private changed(name: string) {
    const attribute = this.attribute(name);
    this.fire("onchange", name, attribute, null, this.onChange.get(name));
    this.applyRules(false, name);
  }

  /** Business rules run when the form opens and when the column of their condition changes. */
  private applyRules(all: boolean, column?: string, depth = 0) {
    for (const rule of this.org.rules) {
      if (rule.table !== this.table.name || (!all && rule.when.column !== column)) continue;
      const on = this.org.ruleApplies(rule, this.values);
      for (const a of rule.then) this.applyAction(rule, a, on, depth);
    }
  }

  private applyAction(rule: BusinessRule, a: RuleAction, on: boolean, depth: number) {
    const c = this.control(a.column);
    if (a.type === "show" || a.type === "hide") c.visible = (a.type === "show") === on;
    else if (a.type === "lock" || a.type === "unlock") c.disabled = (a.type === "lock") === on;
    else if (a.type === "require" || a.type === "optional") this.required.set(a.column, (a.type === "require") === on ? "required" : "none");
    else if (a.type === "error") {
      if (on) c.notes.set(`rule:${rule.name}`, a.message);
      else c.notes.delete(`rule:${rule.name}`);
    } else if (a.type === "set" && on && this.formType <= 2) {
      const value = this.org.coerce(this.table, this.org.column(this.table, a.column), a.value, true);
      if (sameValue(value, this.values[a.column])) return;
      this.values[a.column] = value;
      if (depth < 5) this.applyRules(false, a.column, depth + 1);
    }
  }

  // ── What the user does ───────────────────────────────────────────────────

  /** The user types a value into a field. */
  setField(name: string, text: string | null) {
    const column = this.org.column(this.table, name);
    if (!this.onForm(column.name)) fail(`The column '${column.name}' isn't on this form.`);
    const label = column.label;
    if (this.formType > 2) fail(this.formType === 4 ? `This record is ${this.org.display(this.table.columns.statecode, this.saved.statecode).toLowerCase()}, so its form is read-only.` : "You don't have permission to change this record: the form is read-only.");
    if (!this.visible(column.name)) fail(`"${label}" is hidden on this form.`);
    if (this.disabled(column.name)) fail(`"${label}" is locked on this form.`);
    const option = text !== null && column.options ? this.options(column).find((o) => o.label.toLowerCase() === text.toLowerCase() || String(o.value) === text) : undefined;
    if (text && column.options && column.type !== "state" && !option) fail(`"${text}" isn't an option of "${label}". Choose: ${this.options(column).map((o) => o.label).join(", ")}.`);
    const value = this.org.coerce(this.table, column, option ? option.value : text, !option);
    if (isRef(value)) {
      const names = this.lookupChoices(column);
      if (!names.some((n) => n.id === value.id)) fail(`"${this.org.nameOf(value)}" isn't offered by the "${label}" lookup: a filter on the form excludes it.`);
    }
    if (sameValue(value, this.values[column.name])) return;
    this.values[column.name] = value;
    this.changed(column.name);
  }

  /** The records a lookup offers, after the form's custom filters. */
  lookupChoices(column: Column): { id: string; name: string; table: string }[] {
    const c = this.control(column.name);
    c.filters = [];
    for (const l of c.preSearch) this.run("PreSearch", l, { getFormContext: () => this.formContext, getEventSource: () => this.controlApi(column.name) });
    return (column.targets ?? []).flatMap((name) => {
      const table = this.org.table(name);
      if (!this.org.hasAny(this.org.userId, "read", table)) return [];
      let rows = this.org.readable(table, this.org.userId).filter((r) => table.system || r.statecode === 0);
      for (const f of c.filters.filter((x) => x.table === "" || x.table === name)) {
        const hits = new Set(runFetch(this.org, `<fetch><entity name="${name}"><attribute name="${table.id}"/>${f.xml}</entity></fetch>`).rows.map((r) => r.id));
        rows = rows.filter((r) => hits.has(String(r[table.id])));
      }
      return rows.map((r) => ({ id: String(r[table.id]), name: this.org.recordName(table, r), table: name }));
    });
  }

  save(): SaveResult {
    this.lastSave = this.trySave();
    return this.lastSave;
  }

  private trySave(): SaveResult {
    if (this.formType > 2) return { ok: false, message: "This form is read-only." };
    let prevented = false;
    const args = { preventDefault: () => void (prevented = true), isDefaultPrevented: () => prevented, getSaveMode: () => 1 };
    this.fire("onsave", undefined, this.formContext.data.entity, args, this.onSave);
    if (prevented) return { ok: false, message: "A form script cancelled the save (preventDefault)." };

    for (const name of this.columns) {
      const note = [...this.control(name).notes.values()][0];
      if (note && this.visible(name)) return { ok: false, message: `${this.table.columns[name].label}: ${note}` };
    }
    const missing = this.columns.filter((c) => this.requiredLevel(c) === "required" && this.visible(c) && !this.table.columns[c].readonly && ((this.values[c] ?? null) === null || this.values[c] === ""));
    if (missing.length) return { ok: false, message: `${missing.map((c) => this.table.columns[c].label).join(", ")}: Required fields must be filled in.` };

    const dirty = this.dirtyColumns();
    const send = this.columns.filter((c) => {
      const mode = this.submit.get(c) ?? "dirty";
      return c !== "statecode" && (mode === "always" || (mode === "dirty" && (dirty.includes(c) || (!this.id && (this.values[c] ?? null) !== null))));
    });
    const changes: Rec = Object.fromEntries(send.map((c) => [c, this.values[c] ?? null]));
    try {
      if (!this.id) this.id = this.org.create(this.table.name, changes);
      else if (Object.keys(changes).length) this.org.update(this.table.name, this.id, changes);
    } catch (e) {
      if (!(e instanceof CrmError)) throw e;
      return { ok: false, message: e.message };
    }
    this.reload();
    for (const l of this.onData) this.run("OnLoad of the data", l, { getFormContext: () => this.formContext });
    return { ok: true };
  }

  /** Reads the record again; unsaved changes are lost. */
  reload() {
    if (!this.id) return;
    this.saved = { ...this.org.retrieve(this.table.name, this.id, this.org.userId) };
    this.values = { ...this.saved };
    this.applyRules(true);
  }

  // ── formContext ──────────────────────────────────────────────────────────

  private toScript(column: Column, value: Val | undefined): unknown {
    if (value === null || value === undefined) return null;
    if (isRef(value)) return [{ id: `{${value.id.toUpperCase()}}`, name: this.org.nameOf(value), entityType: value.table }];
    return column.type === "datetime" ? new Date(String(value)) : value;
  }

  private fromScript(column: Column, value: unknown): Val {
    if (value === null || value === undefined) return null;
    if (column.type === "lookup") {
      const item = (Array.isArray(value) ? value[0] : undefined) as { id?: string; entityType?: string } | undefined;
      if (Array.isArray(value) && !item) return null;
      if (!item?.id || !item.entityType) return fail(`setValue on the lookup '${column.name}' needs an array: [{ id, name, entityType }].`);
      return this.org.coerce(this.table, column, { table: item.entityType, id: cleanId(item.id) });
    }
    if (column.type === "datetime") return value instanceof Date ? this.org.coerce(this.table, column, value.toISOString()) : fail(`setValue on the date '${column.name}' needs a Date object.`);
    return this.org.coerce(this.table, column, value);
  }

  private collection<T>(items: () => T[], name: (item: T) => string) {
    return {
      forEach: (fn: (item: T, i: number) => void) => items().forEach(fn),
      get: (key?: string | number | ((item: T, i: number) => boolean)) => {
        const list = items();
        if (key === undefined) return list;
        if (typeof key === "function") return list.filter(key);
        return (typeof key === "number" ? list[key] : list.find((x) => name(x) === key)) ?? null;
      },
      getLength: () => items().length,
    };
  }

  private attribute(name: string) {
    const column = this.table.columns[name];
    if (!column || !this.onForm(name)) return null;
    const types: Record<string, string> = { text: "string", memo: "memo", int: "integer", decimal: "decimal", money: "money", bool: "boolean", datetime: "datetime", choice: "optionset", state: "optionset", status: "optionset", lookup: "lookup", id: "string" };
    const option = () => this.options(column).find((o) => o.value === this.values[name]) ?? column.options?.find((o) => o.value === this.values[name]);
    const choice = Boolean(column.options);
    return {
      getName: () => name,
      getAttributeType: () => types[column.type],
      getValue: () => this.toScript(column, this.values[name]),
      setValue: (v: unknown) => {
        this.values[name] = this.fromScript(column, v);
      },
      ...(choice
        ? {
            getText: () => option()?.label ?? null,
            getSelectedOption: () => (option() ? { value: option()!.value, text: option()!.label } : null),
            getOptions: () => (column.options ?? []).map((o) => ({ value: o.value, text: o.label })),
            getOption: (v: number) => {
              const o = column.options?.find((x) => x.value === v);
              return o ? { value: o.value, text: o.label } : null;
            },
          }
        : {}),
      getInitialValue: () => this.saved[name] ?? null,
      getRequiredLevel: () => this.requiredLevel(name),
      setRequiredLevel: (level: RequiredLevel) => {
        if (!["none", "recommended", "required"].includes(level)) fail(`setRequiredLevel takes "none", "recommended" or "required", not ${JSON.stringify(level)}.`);
        this.required.set(name, level);
      },
      getIsDirty: () => !sameValue(this.values[name], this.saved[name]),
      getSubmitMode: () => this.submit.get(name) ?? "dirty",
      setSubmitMode: (mode: "always" | "never" | "dirty") => void this.submit.set(name, mode),
      isValid: () => this.control(name).notes.size === 0,
      addOnChange: (fn: Listener) => void this.onChange.set(name, [...(this.onChange.get(name) ?? []), fn]),
      removeOnChange: (fn: Listener) => void this.onChange.set(name, (this.onChange.get(name) ?? []).filter((x) => x !== fn)),
      fireOnChange: () => this.changed(name),
      controls: this.collection(
        () => [this.controlApi(name)],
        () => name,
      ),
    };
  }

  private controlApi(name: string) {
    const column = this.table.columns[name];
    if (!column || !this.onForm(name)) return null;
    const c = this.control(name);
    const own = () => (c.options ??= [...(column.options ?? [])]);
    return {
      getName: () => name,
      getControlType: () => (column.type === "lookup" ? "lookup" : column.options ? "optionset" : "standard"),
      getAttribute: () => this.attribute(name),
      getVisible: () => c.visible,
      setVisible: (v: boolean) => void (c.visible = Boolean(v)),
      getDisabled: () => this.disabled(name),
      setDisabled: (v: boolean) => void (c.disabled = Boolean(v)),
      getLabel: () => c.label ?? column.label,
      setLabel: (text: string) => void (c.label = text),
      setFocus: () => {},
      setNotification: (text: string, id = "default") => {
        c.notes.set(id, text);
        return true;
      },
      clearNotification: (id?: string) => {
        if (id === undefined) c.notes.clear();
        else c.notes.delete(id);
        return true;
      },
      addNotification: (n: { messages?: string[]; uniqueId?: string; notificationLevel?: string }) => {
        if (n.notificationLevel !== "RECOMMENDATION") c.notes.set(n.uniqueId ?? "default", n.messages?.join(" ") ?? "");
        return true;
      },
      getOptions: () => this.options(column).map((o) => ({ value: o.value, text: o.label })),
      clearOptions: () => void (c.options = []),
      removeOption: (value: number) => void (c.options = own().filter((o) => o.value !== value)),
      addOption: (o: { value: number; text: string }, index?: number) => {
        if (!column.options?.some((x) => x.value === o.value)) fail(`addOption: ${o.value} isn't an option of '${name}'.`);
        const list = own();
        c.options = index === undefined ? [...list, { value: o.value, label: o.text }] : [...list.slice(0, index), { value: o.value, label: o.text }, ...list.slice(index)];
      },
      addPreSearch: (fn: Listener) => void c.preSearch.push(fn),
      removePreSearch: (fn: Listener) => void (c.preSearch = c.preSearch.filter((x) => x !== fn)),
      addCustomFilter: (xml: string, table = "") => void c.filters.push({ xml, table }),
    };
  }

  readonly formContext = this.buildContext();

  private buildContext() {
    const all = <T>(get: (name: string) => T | null) => (): T[] => this.columns.map(get).filter((x): x is T => x !== null);
    const attributes = all((c) => this.attribute(c));
    const controls = all((c) => this.controlApi(c));
    const pick = <T>(items: () => T[], get: (name: string) => T | null, key: (item: T) => string) => (arg?: string | number | ((item: T, i: number) => boolean)) =>
      typeof arg === "string" ? get(arg) : this.collection(items, key).get(arg);
    const sectionApi = (tab: string, s: { name: string; label: string; columns: string[] }) => ({
      getName: () => s.name,
      getLabel: () => s.label,
      getVisible: () => !this.hiddenSections.has(`${tab}/${s.name}`),
      setVisible: (v: boolean) => void (v ? this.hiddenSections.delete(`${tab}/${s.name}`) : this.hiddenSections.add(`${tab}/${s.name}`)),
      controls: this.collection(
        () => s.columns.map((c) => this.controlApi(c)).filter((c) => c !== null),
        (c) => c.getName(),
      ),
    });
    const tabs = this.collection(
      () =>
        this.table.tabs.map((t) => ({
          getName: () => t.name,
          getLabel: () => this.tabLabels.get(t.name) ?? t.label,
          setLabel: (text: string) => void this.tabLabels.set(t.name, text),
          getVisible: () => !this.hiddenTabs.has(t.name),
          setVisible: (v: boolean) => void (v ? this.hiddenTabs.delete(t.name) : this.hiddenTabs.add(t.name)),
          getDisplayState: () => (this.activeTab === t.name ? "expanded" : "collapsed"),
          setDisplayState: (s: string) => void (s === "expanded" && (this.activeTab = t.name)),
          setFocus: () => void (this.activeTab = t.name),
          sections: this.collection(
            () => t.sections.map((s) => sectionApi(t.name, s)),
            (s) => s.getName(),
          ),
        })),
      (t) => t.getName(),
    );
    const saveNow = () => {
      if (this.loading) return Promise.reject(new Error("The form is still loading."));
      const r = this.save();
      return r.ok ? Promise.resolve({ savedEntityReference: { entityType: this.table.name, id: this.id, name: this.title } }) : Promise.reject({ message: r.message });
    };
    return {
      getAttribute: pick(attributes, (n) => this.attribute(n), (a) => a!.getName()),
      getControl: pick(controls, (n) => this.controlApi(n), (c) => c!.getName()),
      data: {
        entity: {
          getId: () => (this.id ? `{${this.id.toUpperCase()}}` : ""),
          getEntityName: () => this.table.name,
          getEntityReference: () => ({ id: this.id, entityType: this.table.name, name: this.title }),
          getPrimaryAttributeValue: () => this.values[this.table.primary] ?? null,
          getIsDirty: () => this.dirty,
          isValid: () => this.columns.every((c) => this.requiredLevel(c) !== "required" || (this.values[c] ?? null) !== null),
          attributes: this.collection(attributes, (a) => a!.getName()),
          addOnSave: (fn: Listener) => void this.onSave.push(fn),
          removeOnSave: (fn: Listener) => void (this.onSave = this.onSave.filter((x) => x !== fn)),
          save: saveNow,
        },
        save: saveNow,
        refresh: (save = false) => {
          if (save) return saveNow();
          this.reload();
          return Promise.resolve();
        },
        getIsDirty: () => this.dirty,
        isValid: () => true,
        addOnLoad: (fn: Listener) => void this.onData.push(fn),
        removeOnLoad: (fn: Listener) => void (this.onData = this.onData.filter((x) => x !== fn)),
      },
      ui: {
        getFormType: () => this.formType,
        setFormNotification: (text: string, level: Level, id: string) => {
          if (!["ERROR", "WARNING", "INFO"].includes(level)) fail('setFormNotification takes a level: "ERROR", "WARNING" or "INFO".');
          this.notes.set(String(id), { level, text: String(text) });
          return true;
        },
        clearFormNotification: (id: string) => this.notes.delete(String(id)),
        refreshRibbon: () => {},
        close: () => this.host.close(),
        tabs,
        controls: this.collection(controls, (c) => c!.getName()),
      },
    };
  }
}
