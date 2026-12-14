/** NestFactory, the application object, the middleware consumer and @nestjs/testing. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-function-type */
import { instanceLoader, nameOf, NestContainer, type ModuleRecord, type ProviderOverride } from "./container";
import { Module, Scope, type ModuleMetadata } from "./decorators";
import { HttpAdapter, HttpAdapterHost, Router, type AppSettings, type MiddlewareEntry, type RawRequest } from "./http";
import { ALL_LEVELS, applyLoggerOption, Logger, logState, type LoggerService } from "./logger";

/** Set by the runtime: the playground keeps the application that called listen() to send it requests. */
export const appHooks: { onListen: ((app: NestApplication) => void) | null } = { onListen: null };

type RouteInfo = string | { path: string; method?: number } | Function;

class MiddlewareConfigProxy {
  private excludes: RouteInfo[] = [];
  constructor(
    private readonly consumer: MiddlewareConsumer,
    private readonly middleware: unknown[],
  ) {}
  exclude(...routes: RouteInfo[]) {
    this.excludes.push(...routes);
    return this;
  }
  forRoutes(...routes: RouteInfo[]) {
    this.consumer.entries.push({ middleware: this.middleware, routes, excludes: this.excludes });
    return this.consumer;
  }
}

export class MiddlewareConsumer {
  readonly entries: { middleware: unknown[]; routes: RouteInfo[]; excludes: RouteInfo[] }[] = [];
  apply(...middleware: unknown[]) {
    return new MiddlewareConfigProxy(this, middleware.flat());
  }
}

const loggers = { factory: new Logger("NestFactory"), app: new Logger("NestApplication") };

export class NestApplicationContext {
  protected initialized = false;
  protected closed = false;

  constructor(
    protected readonly container: NestContainer,
    protected readonly root: ModuleRecord,
  ) {}

  get<T = any>(token: unknown, options: { strict?: boolean } = {}): T {
    const w = options.strict ? this.container.findIn(token, this.root) : this.container.findAnywhere(token);
    if (!w) throw new Error(`Nest could not find ${nameOf(token)} element (this provider does not exist in the current context)`);
    if (w.scope !== Scope.DEFAULT || this.container.isRequestScoped(w))
      throw new Error(`${w.name} is marked as a scoped provider. Request and transient-scoped providers can't be used in combination with "get()" method. Please, use "resolve()" instead.`);
    return (w.def.kind === "value" ? w.def.useValue : w.instance) as T;
  }

  async resolve<T = any>(token: unknown, contextId?: unknown): Promise<T> {
    const w = this.container.findAnywhere(token);
    if (!w) throw new Error(`Nest could not find ${nameOf(token)} element (this provider does not exist in the current context)`);
    return this.container.instanceOf(w, this.container.contextFor(contextId));
  }

  /** Narrows get() to one module: app.select(CatsModule).get(CatsService, { strict: true }). */
  select(module: unknown) {
    const rec = this.container.modules.find((m) => m.metatype === module || m.key === module);
    if (!rec) throw new Error(`Nest could not select the given module (${nameOf(module)}). It does not exist in the current context.`);
    return new NestApplicationContext(this.container, rec);
  }

  async init(): Promise<this> {
    if (this.initialized) return this;
    await this.container.callHook("onModuleInit");
    await this.container.callHook("onApplicationBootstrap");
    this.initialized = true;
    return this;
  }

  async close(signal?: string) {
    if (this.closed) return;
    this.closed = true;
    await this.container.callHook("onModuleDestroy");
    await this.container.callHook("beforeApplicationShutdown", signal);
    await this.container.callHook("onApplicationShutdown", signal);
  }

  useLogger(logger: LoggerService | false) {
    applyLoggerOption(logger);
  }
  enableShutdownHooks() {
    return this;
  }
  flushLogs() {}
}

export class NestApplication extends NestApplicationContext implements AppSettings {
  globalPrefix = "";
  prefixExclude: AppSettings["prefixExclude"] = [];
  globalPipes: unknown[] = [];
  globalGuards: unknown[] = [];
  globalInterceptors: unknown[] = [];
  globalFilters: unknown[] = [];
  cors: string | null = null;
  readonly router: Router;
  private readonly adapter: HttpAdapter;
  private port: number | string = 3000;
  private readonly server = {
    __handle: (raw: RawRequest) => this.router.handle(raw),
    listen: () => this.server,
    close: () => {},
    address: () => ({ address: "127.0.0.1", family: "IPv4", port: Number(this.port) }),
  };

  constructor(container: NestContainer, root: ModuleRecord, options: { cors?: boolean | { origin?: string } } = {}) {
    super(container, root);
    this.router = new Router(container, this);
    this.adapter = (container.builtins.get(HttpAdapterHost) as HttpAdapterHost).httpAdapter;
    if (options.cors) this.enableCors(options.cors === true ? undefined : options.cors);
  }

  useGlobalPipes(...pipes: unknown[]) {
    this.globalPipes.push(...pipes);
    return this;
  }
  useGlobalGuards(...guards: unknown[]) {
    this.globalGuards.push(...guards);
    return this;
  }
  useGlobalInterceptors(...interceptors: unknown[]) {
    this.globalInterceptors.push(...interceptors);
    return this;
  }
  useGlobalFilters(...filters: unknown[]) {
    this.globalFilters.push(...filters);
    return this;
  }
  setGlobalPrefix(prefix: string, options: { exclude?: AppSettings["prefixExclude"] } = {}) {
    this.globalPrefix = prefix;
    this.prefixExclude = options.exclude ?? [];
    return this;
  }
  enableCors(options?: { origin?: string | boolean }) {
    this.cors = typeof options?.origin === "string" ? options.origin : "*";
    return this;
  }
  enableVersioning() {
    return this;
  }
  /** Express-style functional middleware for every route, e.g. app.use(helmet()). */
  use(...fns: MiddlewareEntry["fn"][]) {
    this.router.globalMiddleware.push(...fns.flat());
    return this;
  }
  getHttpServer() {
    return this.server;
  }
  getHttpAdapter() {
    return this.adapter;
  }
  async getUrl() {
    return `http://127.0.0.1:${this.port}`;
  }

  async init(): Promise<this> {
    if (this.initialized) return this;
    // Routes first: configure() may pass controllers to forRoutes(), which needs their routes.
    this.router.build();
    await this.registerMiddleware();
    await this.container.callHook("onModuleInit");
    await this.container.callHook("onApplicationBootstrap");
    this.initialized = true;
    loggers.app.log("Nest application successfully started");
    return this;
  }

  async listen(port: number | string = 3000) {
    this.port = port;
    await this.init();
    appHooks.onListen?.(this);
    return this.server;
  }

  /** The routes the router knows, for the playground's request form. */
  routeTable() {
    return this.router.routes.map((r) => ({ method: r.method, path: r.path }));
  }

  /** Calls configure(consumer) on every module class, deeper modules first, and turns it into matchers. */
  private async registerMiddleware() {
    const modules = [...this.container.modules].sort((a, b) => b.distance - a.distance);
    const entries: MiddlewareEntry[] = [];
    for (const rec of modules) {
      const instance = rec.instance as { configure?: (c: MiddlewareConsumer) => unknown } | undefined;
      if (typeof instance?.configure !== "function") continue;
      const consumer = new MiddlewareConsumer();
      await instance.configure(consumer);
      for (const entry of consumer.entries) {
        const include = entry.routes.flatMap((r) => this.matchersFor(r));
        const exclude = entry.excludes.flatMap((r) => this.matchersFor(r));
        const matches = (req: Parameters<MiddlewareEntry["matches"]>[0]) => include.some((m) => m(req)) && !exclude.some((m) => m(req));
        for (const item of entry.middleware) {
          let fn: MiddlewareEntry["fn"];
          if (typeof item === "function" && item.prototype && typeof item.prototype.use === "function") {
            const instancePromise = this.container.enhancer(item, rec, null);
            fn = Object.defineProperty(async (req, res, next) => (await instancePromise).use(req, res, next), "name", { value: item.name });
          } else fn = item as MiddlewareEntry["fn"];
          entries.push({ fn, matches });
        }
      }
    }
    this.router.moduleMiddleware = entries;
  }

  private matchersFor(route: RouteInfo): ((req: any) => boolean)[] {
    if (typeof route === "function") return this.router.routesOf(route).map((r) => (req: any) => (r.method === "ALL" || r.method === req.method) && r.regex.test(req.path));
    if (typeof route === "string") return [this.router.pathMatcher(route)];
    return [this.router.pathMatcher(route.path, route.method)];
  }
}

type BootstrapOptions = { overrides?: Map<unknown, ProviderOverride>; enhancerOverrides?: Map<unknown, unknown> };

async function bootstrap(module: unknown, options: BootstrapOptions = {}) {
  const container = new NestContainer();
  if (options.overrides) container.overrides = options.overrides;
  if (options.enhancerOverrides) container.enhancerOverrides = options.enhancerOverrides;
  container.builtins.set(HttpAdapterHost, new HttpAdapterHost());
  const root = await container.scan(module);
  await container.instantiate((rec) => instanceLoader.log(`${rec.name} dependencies initialized`));
  return { container, root };
}

type FactoryOptions = { logger?: LoggerService | false | string[]; cors?: boolean | { origin?: string }; abortOnError?: boolean; bufferLogs?: boolean };

export const NestFactory = {
  async create(module: unknown, adapterOrOptions?: unknown, maybeOptions?: FactoryOptions) {
    const options = ((maybeOptions ?? (adapterOrOptions && typeof adapterOrOptions === "object" && !("getInstance" in adapterOrOptions) ? adapterOrOptions : {})) ?? {}) as FactoryOptions;
    logState.levels = ALL_LEVELS;
    logState.custom = null;
    if (options.logger !== undefined) applyLoggerOption(options.logger);
    loggers.factory.log("Starting Nest application...");
    const { container, root } = await bootstrap(module);
    return new NestApplication(container, root, options);
  },

  async createApplicationContext(module: unknown, options: FactoryOptions = {}) {
    logState.levels = ALL_LEVELS;
    logState.custom = null;
    if (options.logger !== undefined) applyLoggerOption(options.logger);
    loggers.factory.log("Starting Nest application...");
    const { container, root } = await bootstrap(module);
    const ctx = new NestApplicationContext(container, root);
    await ctx.init();
    return ctx;
  },

  async createMicroservice(): Promise<never> {
    throw new Error("Microservices are not part of this simulator: it runs HTTP applications only.");
  },
};

// ------------------------------------------------------------ @nestjs/testing

export class TestingModule extends NestApplicationContext {
  createNestApplication(options: FactoryOptions = {}) {
    if (options.logger !== undefined) applyLoggerOption(options.logger);
    return new NestApplication(this.container, this.root, options);
  }
}

type OverrideBy<T> = { useValue(value: unknown): T; useClass(cls: new (...args: any[]) => unknown): T; useFactory(o: { factory: (...args: any[]) => unknown; inject?: unknown[] }): T };

export class TestingModuleBuilder {
  private readonly overrides = new Map<unknown, ProviderOverride>();
  private readonly enhancerOverrides = new Map<unknown, unknown>();

  constructor(private readonly metadata: ModuleMetadata) {}

  overrideProvider(token: unknown): OverrideBy<this> {
    return {
      useValue: (value) => (this.overrides.set(token, { kind: "value", useValue: value }), this),
      useClass: (cls) => (this.overrides.set(token, { kind: "class", useClass: cls }), this),
      useFactory: ({ factory, inject = [] }) => (this.overrides.set(token, { kind: "factory", useFactory: factory, inject }), this),
    };
  }

  private overrideEnhancer(type: unknown): OverrideBy<this> {
    return {
      useValue: (value) => (this.enhancerOverrides.set(type, value), this),
      useClass: (cls) => (this.enhancerOverrides.set(type, new cls()), this),
      useFactory: ({ factory }) => (this.enhancerOverrides.set(type, factory()), this),
    };
  }
  overrideGuard(type: unknown) {
    return this.overrideEnhancer(type);
  }
  overrideInterceptor(type: unknown) {
    return this.overrideEnhancer(type);
  }
  overridePipe(type: unknown) {
    return this.overrideEnhancer(type);
  }
  overrideFilter(type: unknown) {
    return this.overrideEnhancer(type);
  }

  async compile() {
    // Like Nest's TestingLogger: only errors are printed while testing.
    logState.custom = null;
    logState.levels = ["error", "fatal"];
    class RootTestModule {}
    Module(this.metadata)(RootTestModule);
    const { container, root } = await bootstrap(RootTestModule, { overrides: this.overrides, enhancerOverrides: this.enhancerOverrides });
    return new TestingModule(container, root);
  }
}

export const Test = {
  createTestingModule(metadata: ModuleMetadata) {
    return new TestingModuleBuilder(metadata);
  },
};

