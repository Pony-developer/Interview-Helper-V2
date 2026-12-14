/**
 * The dependency injection container: scans the module graph from the root module, registers providers,
 * resolves constructor dependencies through the module's own providers, the exports of its imports and
 * global modules, and creates instances in the right scope (singleton, request or transient). Error
 * messages follow real Nest, because reading them is half of learning DI.
 */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-function-type */
import { isForwardRef, META, Scope, type ScopeValue } from "./decorators";
import { Logger } from "./logger";
import { getMetadata, getOwnMetadata } from "./reflect";
import { Reflector } from "./reflector";

export const REQUEST = "REQUEST";
export const INQUIRER = "INQUIRER";
export const APP_GUARD = "APP_GUARD";
export const APP_PIPE = "APP_PIPE";
export const APP_INTERCEPTOR = "APP_INTERCEPTOR";
export const APP_FILTER = "APP_FILTER";

const ENHANCER_TOKENS: Record<string, keyof AppEnhancers> = {
  [APP_GUARD]: "guards",
  [APP_PIPE]: "pipes",
  [APP_INTERCEPTOR]: "interceptors",
  [APP_FILTER]: "filters",
};

type Ctor = new (...args: any[]) => any;

export type ProviderDef =
  | { kind: "class"; token: unknown; useClass: Ctor; scope?: ScopeValue }
  | { kind: "value"; token: unknown; useValue: unknown }
  | { kind: "factory"; token: unknown; useFactory: (...args: any[]) => unknown; inject: unknown[]; scope?: ScopeValue }
  | { kind: "existing"; token: unknown; useExisting: unknown };

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type ProviderOverride = DistributiveOmit<ProviderDef, "token">;
export type AppEnhancers = { guards: Wrapper[]; pipes: Wrapper[]; interceptors: Wrapper[]; filters: Wrapper[] };
export type RequestContext = { request: unknown; instances: Map<Wrapper, Promise<unknown>> };

export function nameOf(token: unknown): string {
  if (typeof token === "function") return token.name || "Function";
  if (typeof token === "symbol") return token.toString();
  if (token === undefined) return "dependency";
  if (isForwardRef(token)) return nameOf(token.forwardRef());
  return String(token);
}

export class ModuleRecord {
  readonly providers = new Map<unknown, Wrapper>();
  readonly controllers: Wrapper[] = [];
  readonly imports: ModuleRecord[] = [];
  readonly exports = new Set<unknown>();
  global = false;
  moduleWrapper!: Wrapper;

  constructor(
    readonly metatype: Function,
    readonly key: unknown,
    public distance: number,
  ) {}

  get name() {
    return this.metatype.name;
  }

  get instance() {
    return this.moduleWrapper.instance;
  }
}

export class Wrapper {
  instance: unknown;
  promise?: Promise<unknown>;
  reqScoped?: boolean;

  constructor(
    readonly token: unknown,
    readonly def: ProviderDef,
    readonly host: ModuleRecord,
    readonly kind: "provider" | "controller" | "module" | "enhancer",
  ) {}

  get name() {
    return this.def.kind === "class" ? this.def.useClass.name : nameOf(this.token);
  }

  get scope(): ScopeValue {
    const d = this.def;
    if (d.kind === "value" || d.kind === "existing") return Scope.DEFAULT;
    if (d.scope !== undefined) return d.scope;
    if (d.kind === "class") return getMetadata<{ scope?: ScopeValue }>(META.injectable, d.useClass)?.scope ?? Scope.DEFAULT;
    return Scope.DEFAULT;
  }
}

export class NestContainer {
  readonly modules: ModuleRecord[] = [];
  readonly globalModules = new Set<ModuleRecord>();
  readonly appEnhancers: AppEnhancers = { guards: [], pipes: [], interceptors: [], filters: [] };
  readonly builtins = new Map<unknown, unknown>();
  overrides = new Map<unknown, ProviderOverride>();
  enhancerOverrides = new Map<unknown, unknown>();
  private readonly byKey = new Map<unknown, ModuleRecord>();
  private readonly enhancerCache = new Map<ModuleRecord, Map<unknown, Promise<unknown>>>();
  private readonly moduleRefs = new Map<ModuleRecord, ModuleRef>();
  private readonly contexts = new Map<unknown, RequestContext>();

  constructor() {
    this.builtins.set(Reflector, new Reflector());
  }

  // ------------------------------------------------------------ scanning

  async scan(entry: unknown, parent?: ModuleRecord, index = 0, depth = 1): Promise<ModuleRecord> {
    let m: any = isForwardRef(entry) ? entry.forwardRef() : entry;
    m = await m;
    if (!m) {
      if (!parent) throw new Error("The root module is undefined.");
      throw new Error(
        `Nest cannot create the ${parent.name} instance.\nThe module at index [${index}] of the ${parent.name} "imports" array is undefined.\n\n` +
          `Potential causes:\n- A circular dependency between modules. Use forwardRef() to avoid it.\n` +
          `- The module at index [${index}] is of type "undefined". Check your import statements and the type of the module.`,
      );
    }
    const dynamic = typeof m === "object" && "module" in m;
    const cls: Function = dynamic ? m.module : m;
    if (typeof cls !== "function") throw new Error(`"${String(cls)}" is not a module class.`);

    const existing = this.byKey.get(m);
    if (existing) {
      existing.distance = Math.max(existing.distance, depth);
      return existing;
    }

    const meta = getOwnMetadata<Record<string, unknown[]>>(META.module, cls);
    if (!meta && !dynamic) {
      if (getOwnMetadata(META.injectable, cls) || getOwnMetadata(META.controller, cls))
        throw new Error(
          `Classes annotated with @Injectable(), @Catch(), and @Controller() decorators must not appear in the "imports" array of a module.\n` +
            `Please remove "${cls.name}" (including forwarded occurrences, if any) from all of the "imports" arrays.`,
        );
      throw new Error(`"${cls.name}" is not a module: add the @Module() decorator to it${parent ? `, or remove it from the "imports" array of ${parent.name}` : ""}.`);
    }

    const rec = new ModuleRecord(cls, m, depth);
    this.byKey.set(m, rec);
    this.modules.push(rec);
    rec.global = !!getOwnMetadata(META.global, cls) || (dynamic && !!m.global);
    if (rec.global) this.globalModules.add(rec);
    rec.moduleWrapper = new Wrapper(cls, { kind: "class", token: cls, useClass: cls as Ctor }, rec, "module");

    const list = (key: string) => [...((meta?.[key] as unknown[]) ?? []), ...((dynamic ? m[key] : undefined) ?? [])];

    list("providers").forEach((p, i) => this.addProvider(rec, p, i));
    for (const c of list("controllers")) {
      if (typeof c !== "function") throw new Error(`An invalid controller has been detected in ${rec.name}: "${String(c)}".`);
      if (!getMetadata(META.controller, c)) throw new Error(`${c.name} is in the "controllers" array of ${rec.name}, but it has no @Controller() decorator.`);
      rec.controllers.push(new Wrapper(c, { kind: "class", token: c, useClass: c as Ctor }, rec, "controller"));
    }
    const imports = list("imports");
    for (let i = 0; i < imports.length; i++) rec.imports.push(await this.scan(imports[i], rec, i, depth + 1));

    for (const raw of list("exports")) {
      const e = isForwardRef(raw) ? raw.forwardRef() : raw;
      const asModule = rec.imports.find((r) => r.key === e || r.metatype === e);
      if (asModule) {
        rec.exports.add(asModule);
        continue;
      }
      const token = e && typeof e === "object" && "provide" in e ? (e as { provide: unknown }).provide : e;
      if (!rec.providers.has(token))
        throw new Error(
          `Nest cannot export a provider/module that is not a part of the currently processed module (${rec.name}). ` +
            `Please verify whether the exported ${nameOf(token)} is available in this particular context.\n\n` +
            `Possible Solutions:\n- Is ${nameOf(token)} part of the relevant providers/imports within ${rec.name}?`,
        );
      rec.exports.add(token);
    }
    return rec;
  }

  private normalize(p: any, rec: ModuleRecord, index: number): ProviderDef {
    if (typeof p === "function") return { kind: "class", token: p, useClass: p };
    if (p && typeof p === "object" && "provide" in p) {
      const token = p.provide;
      if ("useValue" in p) return { kind: "value", token, useValue: p.useValue };
      if (p.useClass) return { kind: "class", token, useClass: p.useClass, scope: p.scope };
      if (p.useFactory) return { kind: "factory", token, useFactory: p.useFactory, inject: p.inject ?? [], scope: p.scope };
      if ("useExisting" in p) return { kind: "existing", token, useExisting: p.useExisting };
    }
    throw new Error(
      `An invalid provider has been detected at index [${index}] of the ${rec.name} "providers" array: ${p === undefined ? "undefined" : JSON.stringify(p)}.\n` +
        `A provider is a class, or an object with "provide" and one of useClass, useValue, useFactory or useExisting.`,
    );
  }

  private addProvider(rec: ModuleRecord, p: unknown, index: number) {
    const def = this.normalize(p, rec, index);
    const override = this.overrides.get(def.token);
    const final = (override ? { ...override, token: def.token } : def) as ProviderDef;
    const enhancer = typeof def.token === "string" ? ENHANCER_TOKENS[def.token] : undefined;
    if (enhancer) {
      const w = new Wrapper(Symbol(def.token as string), final, rec, "provider");
      rec.providers.set(w.token, w);
      this.appEnhancers[enhancer].push(w);
      return;
    }
    rec.providers.set(def.token, new Wrapper(def.token, final, rec, "provider"));
  }

  // ------------------------------------------------------------ lookup

  /** Finds the provider a module can inject: its own, an import's export, a global module's export, or a built-in. */
  lookup(token: unknown, rec: ModuleRecord): Wrapper | undefined {
    const own = rec.providers.get(token);
    if (own) return own;
    const seen = new Set<ModuleRecord>([rec]);
    for (const imp of rec.imports) {
      const w = this.fromExports(token, imp, seen);
      if (w) return w;
    }
    for (const g of this.globalModules) {
      if (g === rec) continue;
      const w = this.fromExports(token, g, seen);
      if (w) return w;
    }
    return this.builtin(token, rec);
  }

  private fromExports(token: unknown, mod: ModuleRecord, seen: Set<ModuleRecord>): Wrapper | undefined {
    if (seen.has(mod)) return undefined;
    seen.add(mod);
    for (const e of mod.exports) {
      if (e instanceof ModuleRecord) {
        const w = this.fromExports(token, e, seen);
        if (w) return w;
      } else if (e === token) return mod.providers.get(token);
    }
    return undefined;
  }

  private builtin(token: unknown, rec: ModuleRecord): Wrapper | undefined {
    if (token === ModuleRef) {
      let ref = this.moduleRefs.get(rec);
      if (!ref) this.moduleRefs.set(rec, (ref = new ModuleRef(this, rec)));
      return new Wrapper(ModuleRef, { kind: "value", token: ModuleRef, useValue: ref }, rec, "provider");
    }
    if (this.builtins.has(token)) return new Wrapper(token, { kind: "value", token, useValue: this.builtins.get(token) }, rec, "provider");
    return undefined;
  }

  /** Any module's provider or controller, for app.get(token) and moduleRef.get(token, { strict: false }). */
  findAnywhere(token: unknown): Wrapper | undefined {
    for (const rec of this.modules) {
      const w = rec.providers.get(token) ?? rec.controllers.find((c) => c.token === token);
      if (w) return w;
      if (rec.metatype === token) return rec.moduleWrapper;
    }
    return this.modules[0] ? this.builtin(token, this.modules[0]) : undefined;
  }

  findIn(token: unknown, rec: ModuleRecord): Wrapper | undefined {
    return rec.providers.get(token) ?? rec.controllers.find((c) => c.token === token) ?? this.builtin(token, rec);
  }

  // ------------------------------------------------------------ dependencies

  depsOf(cls: Function): { token: unknown; optional: boolean }[] {
    const types = getMetadata<unknown[]>("design:paramtypes", cls) ?? [];
    const self = getMetadata<{ index: number; token: unknown }[]>(META.selfInject, cls) ?? [];
    const optional = getMetadata<number[]>(META.optional, cls) ?? [];
    const n = Math.max(types.length, ...self.map((s) => s.index + 1), 0);
    return Array.from({ length: n }, (_, i) => {
      const s = self.find((x) => x.index === i);
      let token = s ? s.token : types[i];
      if (isForwardRef(token)) token = token.forwardRef();
      return { token, optional: optional.includes(i) };
    });
  }

  private depTokens(w: Wrapper): unknown[] {
    const d = w.def;
    if (d.kind === "class") {
      const props = getMetadata<{ token: unknown }[]>(META.propInject, d.useClass) ?? [];
      return [...this.depsOf(d.useClass).map((x) => x.token), ...props.map((p) => p.token)];
    }
    if (d.kind === "factory") return d.inject.map((i: any) => (i && typeof i === "object" && "token" in i ? i.token : i));
    if (d.kind === "existing") return [d.useExisting];
    return [];
  }

  /** A provider is created per request if it is REQUEST-scoped or depends on something that is. */
  isRequestScoped(w: Wrapper, seen = new Set<Wrapper>()): boolean {
    if (w.reqScoped !== undefined) return w.reqScoped;
    if (seen.has(w)) return false;
    seen.add(w);
    let result = w.scope === Scope.REQUEST;
    if (!result) {
      for (const t of this.depTokens(w)) {
        if (t === REQUEST) {
          result = true;
          break;
        }
        const dep = this.lookup(isForwardRef(t) ? t.forwardRef() : t, w.host);
        if (dep && this.isRequestScoped(dep, seen)) {
          result = true;
          break;
        }
      }
    }
    w.reqScoped = result;
    return result;
  }

  unresolvedError(w: Wrapper, index: number, tokens: unknown[]) {
    const dep = nameOf(tokens[index]);
    const list = tokens.map((t, i) => (i === index ? "?" : nameOf(t))).join(", ");
    const mod = w.host.name;
    return new Error(
      `Nest can't resolve dependencies of the ${w.name} (${list}). Please make sure that the argument ${dep} at index [${index}] is available in the ${mod} context.\n\n` +
        `Potential solutions:\n- Is ${mod} a valid NestJS module?\n- If ${dep} is a provider, is it part of the current ${mod}?\n` +
        `- If ${dep} is exported from a separate @Module, is that module imported within ${mod}?\n  @Module({\n    imports: [ /* the Module containing ${dep} */ ]\n  })`,
    );
  }

  private async dependency(token: unknown, optional: boolean, index: number, tokens: unknown[], w: Wrapper, ctx: RequestContext | null, stack: Wrapper[]) {
    if (token === REQUEST) return ctx?.request;
    if (token === INQUIRER) return stack[stack.length - 2]?.instance;
    const dep = token === undefined ? undefined : this.lookup(token, w.host);
    if (!dep) {
      if (optional) return undefined;
      throw this.unresolvedError(w, index, tokens);
    }
    return this.instanceOf(dep, ctx, stack);
  }

  /** The instance of a provider in its scope: the singleton, the one of this request, or a new transient one. */
  async instanceOf(w: Wrapper, ctx: RequestContext | null, stack: Wrapper[] = []): Promise<any> {
    if (w.def.kind === "value") {
      w.instance = w.def.useValue;
      return w.instance;
    }
    if (stack.includes(w)) {
      const cycle = [...stack.slice(stack.indexOf(w)), w].map((x) => x.name).join(" -> ");
      throw new Error(
        `A circular dependency between providers has been detected: ${cycle}.\n` +
          `Move the shared logic into a third provider that both can inject, or break the cycle with forwardRef() on both sides (not supported by this simulator).`,
      );
    }
    const next = [...stack, w];
    if (w.scope === Scope.TRANSIENT) return this.create(w, ctx, next);
    if (this.isRequestScoped(w)) {
      if (!ctx) throw new Error(`${w.name} is request-scoped: it can only be created while a request is handled.`);
      let p = ctx.instances.get(w);
      if (!p) ctx.instances.set(w, (p = this.create(w, ctx, next)));
      return p;
    }
    if (!w.promise)
      w.promise = this.create(w, null, next).then((v) => {
        w.instance = v;
        return v;
      });
    return w.promise;
  }

  private async create(w: Wrapper, ctx: RequestContext | null, stack: Wrapper[]): Promise<unknown> {
    const d = w.def;
    if (d.kind === "existing") {
      const target = this.lookup(d.useExisting, w.host);
      if (!target) throw this.unresolvedError(w, 0, [d.useExisting]);
      return this.instanceOf(target, ctx, stack);
    }
    if (d.kind === "factory") {
      const tokens = this.depTokens(w);
      const args: unknown[] = [];
      for (let i = 0; i < d.inject.length; i++) {
        const item: any = d.inject[i];
        const optional = !!(item && typeof item === "object" && "token" in item && item.optional);
        args.push(await this.dependency(tokens[i], optional, i, tokens, w, ctx, stack));
      }
      return await d.useFactory(...args);
    }
    if (d.kind === "class") {
      const deps = this.depsOf(d.useClass);
      const tokens = deps.map((x) => x.token);
      const args: unknown[] = [];
      for (let i = 0; i < deps.length; i++) args.push(await this.dependency(deps[i].token, deps[i].optional, i, tokens, w, ctx, stack));
      const instance = new d.useClass(...args);
      for (const p of getMetadata<{ key: string | symbol; token: unknown }[]>(META.propInject, d.useClass) ?? []) {
        instance[p.key] = await this.dependency(isForwardRef(p.token) ? p.token.forwardRef() : p.token, false, 0, [p.token], w, ctx, stack);
      }
      return instance;
    }
    return undefined;
  }

  /** Creates every singleton: module classes, providers and controllers, module by module. */
  async instantiate(onModule?: (rec: ModuleRecord) => void) {
    for (const rec of this.modules) {
      for (const w of [rec.moduleWrapper, ...rec.providers.values(), ...rec.controllers]) {
        if (w.scope === Scope.TRANSIENT && w.kind === "provider") continue;
        if (this.isRequestScoped(w)) continue;
        await this.instanceOf(w, null);
      }
      onModule?.(rec);
    }
  }

  /** A guard, pipe, interceptor, filter or middleware given as a class is created with DI in the module of its controller. */
  async enhancer(item: unknown, rec: ModuleRecord, ctx: RequestContext | null): Promise<any> {
    if (typeof item !== "function") return item;
    if (this.enhancerOverrides.has(item)) return this.enhancerOverrides.get(item);
    let cache = this.enhancerCache.get(rec);
    if (!cache) this.enhancerCache.set(rec, (cache = new Map()));
    const cached = cache.get(item);
    if (cached) return cached;
    const w = new Wrapper(item, { kind: "class", token: item, useClass: item as Ctor }, rec, "enhancer");
    const requestScoped = this.isRequestScoped(w);
    const p = this.instanceOf(w, requestScoped ? ctx : null);
    if (!requestScoped) cache.set(item, p);
    return p;
  }

  contextFor(contextId?: unknown): RequestContext {
    if (contextId === undefined) return { request: undefined, instances: new Map() };
    let ctx = this.contexts.get(contextId);
    if (!ctx) this.contexts.set(contextId, (ctx = { request: undefined, instances: new Map() }));
    return ctx;
  }

  // ------------------------------------------------------------ lifecycle

  /** Calls a lifecycle hook on every static instance: deeper modules first, the module class after its providers. */
  async callHook(hook: string, ...args: unknown[]) {
    const done = new Set<unknown>();
    const modules = [...this.modules].sort((a, b) => b.distance - a.distance);
    for (const rec of modules) {
      const instances = [...rec.providers.values(), ...rec.controllers].filter((w) => w.instance !== undefined).map((w) => w.instance);
      for (const instance of [...instances, rec.instance]) {
        if (!instance || done.has(instance)) continue;
        done.add(instance);
        const fn = (instance as Record<string, unknown>)[hook];
        if (typeof fn === "function") await fn.apply(instance, args);
      }
    }
  }
}

/** Gives a provider access to the container of its module: get(), resolve() and create(). */
export class ModuleRef {
  constructor(
    private readonly container: NestContainer,
    private readonly rec: ModuleRecord,
  ) {}

  get<T = any>(token: unknown, options: { strict?: boolean } = { strict: true }): T {
    const w = options.strict === false ? this.container.findAnywhere(token) : this.container.findIn(token, this.rec);
    if (!w) throw new Error(`Nest could not find ${nameOf(token)} element (this provider does not exist in the current context)`);
    if (w.scope !== Scope.DEFAULT || this.container.isRequestScoped(w))
      throw new Error(`${w.name} is marked as a scoped provider. Request and transient-scoped providers can't be used in combination with "get()" method. Please, use "resolve()" instead.`);
    return (w.def.kind === "value" ? w.def.useValue : w.instance) as T;
  }

  async resolve<T = any>(token: unknown, contextId?: unknown, options: { strict?: boolean } = { strict: true }): Promise<T> {
    const w = options.strict === false ? this.container.findAnywhere(token) : this.container.lookup(token, this.rec);
    if (!w) throw new Error(`Nest could not find ${nameOf(token)} element (this provider does not exist in the current context)`);
    return this.container.instanceOf(w, this.container.contextFor(contextId));
  }

  async create<T = any>(cls: new (...args: any[]) => T): Promise<T> {
    const w = new Wrapper(cls, { kind: "class", token: cls, useClass: cls }, this.rec, "enhancer");
    return this.container.instanceOf(w, this.container.contextFor());
  }
}

let contextIds = 0;
export const ContextIdFactory = { create: () => ({ id: ++contextIds }) };

/** Used by the application to log "AppModule dependencies initialized". */
export const instanceLoader = new Logger("InstanceLoader");
