/**
 * The HTTP layer, in place of Express: routing, Express-like request and response objects, and the request
 * lifecycle in Nest's order: middleware → guards → interceptors (before) → pipes → handler →
 * interceptors (after) → exception filters.
 */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-function-type */
import { defer, isObservable, lastValueFrom, mergeMap, of, from } from "rxjs";
import type { ModuleRecord, NestContainer, RequestContext, Wrapper } from "./container";
import { META, type ParamDef, type RouteMeta } from "./decorators";
import { ForbiddenException, HttpException, NotFoundException, STATUS_TEXT } from "./exceptions";
import { Logger } from "./logger";
import { getMetadata, getOwnMetadata } from "./reflect";

export type RawRequest = { method: string; url: string; headers?: Record<string, string>; body?: unknown };
export type RawResponse = { status: number; headers: Record<string, string>; body: unknown; text: string };

// ------------------------------------------------------------ request and response

export type SimRequest = {
  method: string;
  url: string;
  originalUrl: string;
  path: string;
  params: Record<string, string>;
  query: Record<string, string | string[]>;
  headers: Record<string, string>;
  body: any;
  ip: string;
  hostname: string;
  protocol: string;
  get(name: string): string | undefined;
  header(name: string): string | undefined;
  [key: string]: unknown;
};

function createRequest(raw: RawRequest): SimRequest {
  const url = raw.url.startsWith("/") ? raw.url : `/${raw.url}`;
  const [pathPart, queryPart = ""] = url.split("#")[0].split("?");
  const query: Record<string, string | string[]> = {};
  new URLSearchParams(queryPart).forEach((value, key) => {
    const current = query[key];
    query[key] = current === undefined ? value : Array.isArray(current) ? [...current, value] : [current, value];
  });
  const headers: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw.headers ?? {})) headers[k.toLowerCase()] = String(v);
  let body = raw.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      /* not JSON: keep the text */
    }
  }
  if (body !== undefined && typeof body === "object" && !headers["content-type"]) headers["content-type"] = "application/json";
  let path = pathPart;
  try {
    path = decodeURI(pathPart);
  } catch {
    /* keep it encoded */
  }
  return {
    method: raw.method.toUpperCase(),
    url,
    originalUrl: url,
    path,
    params: {},
    query,
    headers,
    body: body === undefined || body === "" ? {} : body,
    ip: "127.0.0.1",
    hostname: "localhost",
    protocol: "http",
    get: (name) => headers[name.toLowerCase()],
    header: (name) => headers[name.toLowerCase()],
  };
}

export class SimResponse {
  statusCode = 200;
  statusExplicit = false;
  headersMap: Record<string, string> = {};
  text = "";
  finished = false;
  locals: Record<string, unknown> = {};
  onFinish?: () => void;

  status(code: number) {
    this.statusCode = code;
    this.statusExplicit = true;
    return this;
  }
  header(name: string | Record<string, string>, value?: unknown) {
    if (typeof name === "object") for (const [k, v] of Object.entries(name)) this.headersMap[k.toLowerCase()] = String(v);
    else this.headersMap[name.toLowerCase()] = String(value);
    return this;
  }
  set(name: string | Record<string, string>, value?: unknown) {
    return this.header(name, value);
  }
  setHeader(name: string, value: unknown) {
    return this.header(name, value);
  }
  getHeader(name: string) {
    return this.headersMap[name.toLowerCase()];
  }
  removeHeader(name: string) {
    delete this.headersMap[name.toLowerCase()];
  }
  type(contentType: string) {
    return this.header("content-type", contentType);
  }
  get headersSent() {
    return this.finished;
  }
  json(body: unknown) {
    this.headersMap["content-type"] ??= "application/json; charset=utf-8";
    return this.finish(body === undefined ? "" : JSON.stringify(body));
  }
  send(body?: unknown) {
    if (body === undefined || body === null) return this.finish("");
    if (typeof body === "object") return this.json(body);
    this.headersMap["content-type"] ??= "text/html; charset=utf-8";
    return this.finish(String(body));
  }
  sendStatus(code: number) {
    this.status(code);
    this.headersMap["content-type"] ??= "text/plain; charset=utf-8";
    return this.finish(STATUS_TEXT[code] ?? String(code));
  }
  end(chunk?: unknown) {
    return this.finish(chunk === undefined ? "" : String(chunk));
  }
  redirect(a: number | string, b?: string) {
    const [code, url] = typeof a === "number" ? [a, b ?? "/"] : [302, a];
    this.status(code).header("location", url);
    this.headersMap["content-type"] ??= "text/plain; charset=utf-8";
    return this.finish(`${STATUS_TEXT[code] ?? "Found"}. Redirecting to ${url}`);
  }
  cookie(name: string, value: unknown) {
    return this.header("set-cookie", `${name}=${encodeURIComponent(String(value))}; Path=/`);
  }
  private finish(text: string) {
    if (this.finished) throw new Error("Cannot set headers after they are sent to the client");
    this.text = text;
    this.finished = true;
    this.onFinish?.();
    return this;
  }
}

function toRaw(res: SimResponse): RawResponse {
  const json = (res.headersMap["content-type"] ?? "").includes("json");
  let body: unknown = res.text;
  if (json && res.text) {
    try {
      body = JSON.parse(res.text);
    } catch {
      body = res.text;
    }
  } else if (json) body = {};
  return { status: res.statusCode, headers: { ...res.headersMap }, body, text: res.text };
}

/** What `HttpAdapterHost.httpAdapter` offers to a platform-agnostic exception filter. */
export class HttpAdapter {
  reply(res: SimResponse, body: unknown, status?: number) {
    if (status !== undefined) res.status(status);
    if (body === undefined || body === null) return res.send();
    return body && typeof body === "object" ? res.json(body) : res.send(String(body));
  }
  status(res: SimResponse, code: number) {
    return res.status(code);
  }
  setHeader(res: SimResponse, name: string, value: string) {
    return res.header(name, value);
  }
  end(res: SimResponse, message?: string) {
    return res.end(message);
  }
  isHeadersSent(res: SimResponse) {
    return res.finished;
  }
  getRequestUrl(req: SimRequest) {
    return req.originalUrl;
  }
  getRequestMethod(req: SimRequest) {
    return req.method;
  }
  getRequestHostname(req: SimRequest) {
    return req.hostname;
  }
}

export class HttpAdapterHost {
  constructor(public httpAdapter: HttpAdapter = new HttpAdapter()) {}
}

// ------------------------------------------------------------ execution context

export class ExecutionContextHost {
  constructor(
    private readonly args: unknown[],
    private readonly cls?: Function,
    private readonly handler?: Function,
  ) {}
  getClass() {
    return this.cls;
  }
  getHandler() {
    return this.handler;
  }
  getArgs() {
    return this.args;
  }
  getArgByIndex(i: number) {
    return this.args[i];
  }
  getType() {
    return "http";
  }
  switchToHttp() {
    return { getRequest: () => this.args[0], getResponse: () => this.args[1], getNext: () => this.args[2] };
  }
  switchToRpc() {
    return { getData: () => this.args[0], getContext: () => this.args[1] };
  }
  switchToWs() {
    return { getClient: () => this.args[0], getData: () => this.args[1] };
  }
}

// ------------------------------------------------------------ default exception handling

const exceptionsHandler = new Logger("ExceptionsHandler");

/** What BaseExceptionFilter sends: the HttpException's response, or a 500 for anything else (and logs it). */
export function replyWithException(exception: unknown, res: SimResponse) {
  if (res.finished) return;
  if (exception instanceof HttpException) {
    const body = exception.getResponse();
    res.status(exception.getStatus()).json(typeof body === "object" && body !== null ? body : { statusCode: exception.getStatus(), message: body });
    return;
  }
  exceptionsHandler.error(exception instanceof Error ? exception.message : String(exception));
  res.status(500).json({ statusCode: 500, message: "Internal server error" });
}

export class BaseExceptionFilter {
  constructor(protected readonly applicationRef?: unknown) {}
  catch(exception: unknown, host: ExecutionContextHost) {
    replyWithException(exception, host.switchToHttp().getResponse() as SimResponse);
  }
}

// ------------------------------------------------------------ routing

type Route = {
  method: string;
  path: string;
  regex: RegExp;
  keys: string[];
  controller: Wrapper;
  methodName: string | symbol;
  handler: Function;
};

const escape = (s: string) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&");

function compilePath(path: string) {
  const keys: string[] = [];
  let src = "";
  for (const seg of path.split("/").filter(Boolean)) {
    if (seg === "*") {
      src += "(?:/.*)?";
      continue;
    }
    if (seg.startsWith(":")) {
      const optional = seg.endsWith("?");
      keys.push(seg.slice(1).replace(/\?$/, ""));
      src += optional ? "(?:/([^/]+))?" : "/([^/]+)";
      continue;
    }
    src += "/" + escape(seg).replace(/\*/g, ".*");
  }
  return { regex: new RegExp(`^${src}/?$`, "i"), keys };
}

export const joinPath = (...parts: (string | undefined)[]) =>
  "/" +
  parts
    .flatMap((p) => (p ?? "").split("/"))
    .filter(Boolean)
    .join("/");

const routesLog = new Logger("RoutesResolver");
const explorerLog = new Logger("RouterExplorer");

export type MiddlewareEntry = { fn: (req: SimRequest, res: SimResponse, next: (err?: unknown) => void) => unknown; matches: (req: SimRequest) => boolean };

/** The parts of the application the router needs. */
export type AppSettings = {
  globalPrefix: string;
  prefixExclude: (string | { path: string; method?: number })[];
  globalPipes: unknown[];
  globalGuards: unknown[];
  globalInterceptors: unknown[];
  globalFilters: unknown[];
  cors: string | null;
};

export class Router {
  readonly routes: Route[] = [];
  readonly globalMiddleware: MiddlewareEntry["fn"][] = [];
  moduleMiddleware: MiddlewareEntry[] = [];

  constructor(
    private readonly container: NestContainer,
    private readonly app: AppSettings,
  ) {}

  /** Registers the routes of every controller, module by module, in declaration order. */
  build() {
    this.routes.length = 0;
    for (const rec of this.container.modules) {
      for (const controller of rec.controllers) {
        const cls = (controller.def as { useClass: Function }).useClass;
        const meta = getMetadata<{ paths: string[] }>(META.controller, cls)!;
        const names: (string | symbol)[] = [];
        for (let c: Function | null = cls; c && c !== Function.prototype; c = Object.getPrototypeOf(c))
          for (const n of getOwnMetadata<(string | symbol)[]>(META.routes, c) ?? []) if (!names.includes(n)) names.push(n);
        for (const ctrlPath of meta.paths) {
          routesLog.log(`${cls.name} {${this.prefixed(joinPath(ctrlPath), "ALL")}}:`);
          for (const name of names) {
            const handler = cls.prototype[name] as Function;
            const routeMeta = getOwnMetadata<RouteMeta>(META.route, handler);
            if (!routeMeta) continue;
            for (const p of routeMeta.paths) {
              const path = this.prefixed(joinPath(ctrlPath, p), routeMeta.method);
              const { regex, keys } = compilePath(path);
              this.routes.push({ method: routeMeta.method, path, regex, keys, controller, methodName: name, handler });
              explorerLog.log(`Mapped {${path}, ${routeMeta.method}} route`);
            }
          }
        }
      }
    }
  }

  private prefixed(path: string, method: string) {
    if (!this.app.globalPrefix) return path;
    const excluded = this.app.prefixExclude.some((e) => {
      const p = typeof e === "string" ? e : e.path;
      return joinPath(p) === path && (typeof e === "string" || e.method === undefined || e.method === 5 || ROUTE_METHODS[e.method] === method);
    });
    return excluded ? path : joinPath(this.app.globalPrefix, path);
  }

  /** The routes of a controller class, for consumer.forRoutes(CatsController). */
  routesOf(cls: Function) {
    return this.routes.filter((r) => (r.controller.def as { useClass: Function }).useClass === cls);
  }

  pathMatcher(path: string, method?: number) {
    const full = this.prefixed(joinPath(path), "ALL");
    const anyMethod = method === undefined || method === 5;
    const pattern = compilePath(full.replace(/\(\.\*\)/g, "*"));
    // Like Express app.use(path): a middleware for all methods also runs for the sub-paths of its path.
    const prefix = anyMethod && !full.includes("*") ? new RegExp(`^${escape(full === "/" ? "" : full)}(?:/.*)?$`, "i") : null;
    return (req: SimRequest) => (anyMethod || ROUTE_METHODS[method!] === req.method) && (pattern.regex.test(req.path) || !!prefix?.test(req.path));
  }

  match(req: SimRequest): Route | undefined {
    for (const r of this.routes) {
      if (r.method !== "ALL" && r.method !== req.method) continue;
      const m = r.regex.exec(req.path);
      if (!m) continue;
      req.params = {};
      r.keys.forEach((k, i) => {
        if (m[i + 1] !== undefined) req.params[k] = decodeURIComponent(m[i + 1]);
      });
      return r;
    }
    return undefined;
  }

  async handle(raw: RawRequest): Promise<RawResponse> {
    const req = createRequest(raw);
    const res = new SimResponse();
    if (this.app.cors) res.header("access-control-allow-origin", this.app.cors);
    const route = this.match(req);
    try {
      const chain = [...this.globalMiddleware, ...this.moduleMiddleware.filter((m) => m.matches(req)).map((m) => m.fn)];
      if (!(await this.runMiddleware(chain, req, res))) return toRaw(res);
      if (!route) throw new NotFoundException(`Cannot ${req.method} ${req.path}`);
    } catch (e) {
      const appFilters = await Promise.all(this.container.appEnhancers.filters.map((w) => this.container.instanceOf(w, null))).catch(() => []);
      await this.filter(e, new ExecutionContextHost([req, res, () => {}]), [...this.app.globalFilters, ...appFilters], null, null, res);
      return toRaw(res);
    }
    await this.invoke(route, req, res);
    return toRaw(res);
  }

  private async runMiddleware(chain: MiddlewareEntry["fn"][], req: SimRequest, res: SimResponse) {
    for (const fn of chain) {
      const proceed = await new Promise<boolean>((resolve, reject) => {
        let settled = false;
        const done = (v: boolean) => {
          if (!settled) {
            settled = true;
            resolve(v);
          }
        };
        res.onFinish = () => done(false);
        const next = (err?: unknown) => (err ? reject(err) : done(true));
        Promise.resolve()
          .then(() => fn(req, res, next))
          .then(
            () =>
              setTimeout(() => {
                if (!settled) reject(new Error(`The middleware ${fn.name || "function"} neither called next() nor sent a response, so the request would hang forever.`));
              }, 200),
            reject,
          );
      });
      res.onFinish = undefined;
      if (!proceed) return false;
    }
    return true;
  }

  private async invoke(route: Route, req: SimRequest, res: SimResponse) {
    const { controller, handler, methodName } = route;
    const cls = (controller.def as { useClass: Function }).useClass;
    const rec = controller.host;
    const host = new ExecutionContextHost([req, res, () => {}], cls, handler);
    const ctx: RequestContext = { request: req, instances: new Map() };
    const scoped = (w: Wrapper) => (this.container.isRequestScoped(w) ? ctx : null);
    const appLevel = async (ws: Wrapper[]) => Promise.all(ws.map((w) => this.container.instanceOf(w, scoped(w))));
    const own = (key: string) => [...(getMetadata<unknown[]>(key, cls) ?? []), ...(getOwnMetadata<unknown[]>(key, handler) ?? [])];

    try {
      const instance = await this.container.instanceOf(controller, scoped(controller));

      const guards = [...this.app.globalGuards, ...(await appLevel(this.container.appEnhancers.guards)), ...own(META.guards)];
      for (const g of guards) {
        const guard = await this.container.enhancer(g, rec, ctx);
        const result = guard.canActivate(host);
        const allowed = isObservable(result) ? await lastValueFrom(result) : await result;
        if (!allowed) throw new ForbiddenException("Forbidden resource");
      }

      const pipes = [...this.app.globalPipes, ...(await appLevel(this.container.appEnhancers.pipes)), ...own(META.pipes)];
      const params = [...(getMetadata<ParamDef[]>(META.params, cls.prototype, methodName) ?? [])].sort((a, b) => a.index - b.index);
      const types = getMetadata<unknown[]>("design:paramtypes", cls.prototype, methodName) ?? [];
      const resParam = params.find((p) => p.type === "res");

      const run = async () => {
        const args: unknown[] = [];
        for (const p of params) {
          let value = this.extract(p, req, res, host);
          if (p.type === "custom") value = await value;
          if (p.type === "body" || p.type === "query" || p.type === "param" || p.type === "custom") {
            for (const item of [...pipes, ...p.pipes]) {
              const pipe = await this.container.enhancer(item, rec, ctx);
              value = await pipe.transform(value, { type: p.type, metatype: types[p.index], data: p.data });
            }
          }
          args[p.index] = value;
        }
        return handler.apply(instance, args);
      };
      const flatten = (v: unknown) => (isObservable(v) ? v : of(v));
      let next = { handle: () => defer(() => from(run())).pipe(mergeMap(flatten)) };
      const interceptors = [...this.app.globalInterceptors, ...(await appLevel(this.container.appEnhancers.interceptors)), ...own(META.interceptors)];
      for (const item of [...interceptors].reverse()) {
        const interceptor = await this.container.enhancer(item, rec, ctx);
        const inner = next;
        next = { handle: () => defer(() => from(Promise.resolve(interceptor.intercept(host, inner)))).pipe(mergeMap(flatten)) };
      }
      const result = await lastValueFrom(next.handle(), { defaultValue: undefined });

      if (resParam && !resParam.passthrough) {
        if (!res.finished) res.end();
        return;
      }
      this.respond(route, result, res);
    } catch (e) {
      const filters = [...this.app.globalFilters, ...(await appLevel(this.container.appEnhancers.filters).catch(() => [])), ...own(META.filters)];
      await this.filter(e, host, filters, rec, ctx, res);
    }
  }

  private extract(p: ParamDef, req: SimRequest, res: SimResponse, host: ExecutionContextHost): any {
    const pick = (source: Record<string, unknown> | undefined, key?: unknown) => (key === undefined ? source : source?.[String(key)]);
    switch (p.type) {
      case "body":
        return pick(req.body, p.data);
      case "query":
        return pick(req.query, p.data);
      case "param":
        return pick(req.params, p.data);
      case "headers":
        return p.data === undefined ? req.headers : req.headers[String(p.data).toLowerCase()];
      case "req":
        return req;
      case "res":
        return res;
      case "next":
        return () => {};
      case "ip":
        return req.ip;
      case "host":
        return p.data === undefined ? {} : undefined;
      case "custom":
        return p.factory!(p.data, host);
    }
  }

  private respond(route: Route, result: unknown, res: SimResponse) {
    if (res.finished) return;
    const handler = route.handler;
    const redirect = getOwnMetadata<{ url: string; statusCode: number }>(META.redirect, handler);
    if (redirect) {
      const r = (result && typeof result === "object" ? result : {}) as { url?: string; statusCode?: number };
      res.redirect(r.statusCode ?? redirect.statusCode, r.url ?? redirect.url);
      return;
    }
    for (const h of getOwnMetadata<{ name: string; value: string }[]>(META.headers, handler) ?? []) res.header(h.name, h.value);
    if (!res.statusExplicit) res.status(getOwnMetadata<number>(META.httpCode, handler) ?? (route.method === "POST" ? 201 : 200));
    if (result === undefined || result === null) res.send();
    else if (typeof result === "object") res.json(result);
    else res.send(String(result));
  }

  /**
   * `filters` goes from global to method level; they are tried the other way round: method filters first, then
   * controller filters, then global ones. The first whose @Catch() matches the exception handles it.
   */
  private async filter(exception: unknown, host: ExecutionContextHost, filters: unknown[], rec: ModuleRecord | null, ctx: RequestContext | null, res: SimResponse) {
    const candidates = [...filters].reverse();
    for (const item of candidates) {
      const filter = rec ? await this.container.enhancer(item, rec, ctx) : item;
      const types = getMetadata<unknown[]>(META.catch, (filter as object).constructor) ?? [];
      if (types.length && !types.some((t) => typeof t === "function" && exception instanceof t)) continue;
      try {
        await (filter as { catch: (e: unknown, h: unknown) => unknown }).catch(exception, host);
      } catch (inner) {
        replyWithException(inner, res);
      }
      if (!res.finished) res.end();
      return;
    }
    replyWithException(exception, res);
  }
}

export const ROUTE_METHODS = ["GET", "POST", "PUT", "DELETE", "PATCH", "ALL", "OPTIONS", "HEAD"];
