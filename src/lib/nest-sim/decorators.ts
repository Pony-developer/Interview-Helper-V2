/**
 * The decorators of @nestjs/common. Like real Nest they only store metadata; the container (container.ts)
 * and the router (http.ts) read it when the application starts. Route, enhancer and SetMetadata metadata
 * of a method is stored on the method function itself, which is what ExecutionContext.getHandler() returns.
 */
import { defineMetadata, getMetadata, getOwnMetadata } from "./reflect";

export const META = {
  module: "nest:module",
  global: "nest:global",
  injectable: "nest:injectable",
  controller: "nest:controller",
  route: "nest:route",
  routes: "nest:routes",
  params: "nest:route-args",
  selfInject: "nest:self-paramtypes",
  optional: "nest:optional-paramtypes",
  propInject: "nest:property-deps",
  guards: "nest:guards",
  interceptors: "nest:interceptors",
  pipes: "nest:pipes",
  filters: "nest:filters",
  httpCode: "nest:http-code",
  headers: "nest:headers",
  redirect: "nest:redirect",
  catch: "nest:catch",
} as const;

export type Type<T = unknown> = new (...args: any[]) => T; // eslint-disable-line @typescript-eslint/no-explicit-any
export type ForwardReference = { forwardRef: () => unknown };
export type Token = Type | string | symbol | ForwardReference | ((...args: never[]) => unknown);

/** Scope works like the TypeScript enum: Scope.REQUEST === 2 and Scope[2] === "REQUEST". */
export const Scope = { DEFAULT: 0, TRANSIENT: 1, REQUEST: 2, 0: "DEFAULT", 1: "TRANSIENT", 2: "REQUEST" } as const;
export type ScopeValue = 0 | 1 | 2;

export const RequestMethod = {
  GET: 0,
  POST: 1,
  PUT: 2,
  DELETE: 3,
  PATCH: 4,
  ALL: 5,
  OPTIONS: 6,
  HEAD: 7,
  0: "GET",
  1: "POST",
  2: "PUT",
  3: "DELETE",
  4: "PATCH",
  5: "ALL",
  6: "OPTIONS",
  7: "HEAD",
} as const;

export const forwardRef = (fn: () => unknown): ForwardReference => ({ forwardRef: fn });
export const isForwardRef = (x: unknown): x is ForwardReference => !!x && typeof x === "object" && typeof (x as ForwardReference).forwardRef === "function";

const MODULE_KEYS = ["imports", "controllers", "providers", "exports"];

export type ModuleMetadata = { imports?: unknown[]; controllers?: unknown[]; providers?: unknown[]; exports?: unknown[] };

export function Module(metadata: ModuleMetadata = {}) {
  for (const key of Object.keys(metadata))
    if (!MODULE_KEYS.includes(key))
      throw new Error(`Invalid property '${key}' passed into the @Module() decorator. Use imports, controllers, providers or exports.`);
  return (target: object) => defineMetadata(META.module, metadata, target);
}

export function Global() {
  return (target: object) => defineMetadata(META.global, true, target);
}

export function Injectable(options: { scope?: ScopeValue; durable?: boolean } = {}) {
  return (target: object) => defineMetadata(META.injectable, options, target);
}

export function Controller(prefixOrOptions?: string | string[] | { path?: string | string[]; scope?: ScopeValue; host?: string }) {
  const options = typeof prefixOrOptions === "object" && !Array.isArray(prefixOrOptions) ? prefixOrOptions : { path: prefixOrOptions };
  const paths = Array.isArray(options.path) ? options.path : [options.path ?? "/"];
  return (target: object) => {
    defineMetadata(META.controller, { paths, scope: options.scope }, target);
    defineMetadata(META.injectable, { scope: options.scope }, target);
  };
}

/** @Inject(token) on a constructor parameter or a property. */
export function Inject(token?: Token) {
  return (target: object, key: string | symbol | undefined, index?: number) => {
    if (typeof index === "number") {
      const list = [...(getOwnMetadata<{ index: number; token: unknown }[]>(META.selfInject, target) ?? [])];
      list.push({ index, token: token ?? getMetadata<unknown[]>("design:paramtypes", target)?.[index] });
      defineMetadata(META.selfInject, list, target);
    } else {
      const ctor = (target as { constructor: object }).constructor;
      const list = [...(getOwnMetadata<{ key: string | symbol; token: unknown }[]>(META.propInject, ctor) ?? [])];
      list.push({ key: key!, token: token ?? getMetadata("design:type", target, key) });
      defineMetadata(META.propInject, list, ctor);
    }
  };
}

export function Optional() {
  return (target: object, key: string | symbol | undefined, index?: number) => {
    if (typeof index !== "number") return;
    const list = [...(getOwnMetadata<number[]>(META.optional, target) ?? []), index];
    defineMetadata(META.optional, list, target);
  };
}

// ---------------------------------------------------------------- routes

export type RouteMeta = { method: keyof typeof RequestMethod & string; paths: string[] };

function routeDecorator(method: RouteMeta["method"]) {
  return (path: string | string[] = "/") =>
    (target: object, key: string | symbol, descriptor: PropertyDescriptor) => {
      defineMetadata(META.route, { method, paths: Array.isArray(path) ? path : [path] } satisfies RouteMeta, descriptor.value);
      const ctor = (target as { constructor: object }).constructor;
      const list = [...(getOwnMetadata<(string | symbol)[]>(META.routes, ctor) ?? [])];
      if (!list.includes(key)) list.push(key);
      defineMetadata(META.routes, list, ctor);
    };
}

export const Get = routeDecorator("GET");
export const Post = routeDecorator("POST");
export const Put = routeDecorator("PUT");
export const Delete = routeDecorator("DELETE");
export const Patch = routeDecorator("PATCH");
export const Options = routeDecorator("OPTIONS");
export const Head = routeDecorator("HEAD");
export const All = routeDecorator("ALL");

export function HttpCode(statusCode: number) {
  return (_t: object, _k: string | symbol, descriptor: PropertyDescriptor) => defineMetadata(META.httpCode, statusCode, descriptor.value);
}

export function Header(name: string, value: string) {
  return (_t: object, _k: string | symbol, descriptor: PropertyDescriptor) => {
    const list = [...(getOwnMetadata<{ name: string; value: string }[]>(META.headers, descriptor.value) ?? []), { name, value }];
    defineMetadata(META.headers, list, descriptor.value);
  };
}

export function Redirect(url = "", statusCode = 302) {
  return (_t: object, _k: string | symbol, descriptor: PropertyDescriptor) => defineMetadata(META.redirect, { url, statusCode }, descriptor.value);
}

// ---------------------------------------------------------------- route parameters

export type ParamType = "body" | "query" | "param" | "headers" | "req" | "res" | "next" | "ip" | "host" | "custom";
export type ParamDef = {
  index: number;
  type: ParamType;
  data?: unknown;
  pipes: unknown[];
  factory?: (data: unknown, ctx: unknown) => unknown;
  passthrough?: boolean;
};

const isPipeLike = (x: unknown) =>
  typeof x === "function" || (!!x && typeof x === "object" && typeof (x as { transform?: unknown }).transform === "function");

function addParam(target: object, key: string | symbol | undefined, def: ParamDef) {
  const list = [...(getOwnMetadata<ParamDef[]>(META.params, target, key) ?? []), def];
  defineMetadata(META.params, list, target, key);
}

function paramDecorator(type: ParamType) {
  return (dataOrPipe?: unknown, ...pipes: unknown[]) =>
    (target: object, key: string | symbol | undefined, index: number) => {
      const piped = isPipeLike(dataOrPipe);
      addParam(target, key, {
        index,
        type,
        data: piped ? undefined : dataOrPipe,
        pipes: piped ? [dataOrPipe, ...pipes] : pipes,
      });
    };
}

export const Body = paramDecorator("body");
export const Query = paramDecorator("query");
export const Param = paramDecorator("param");
export const Headers = paramDecorator("headers");
export const HostParam = paramDecorator("host");

const simpleParam = (type: ParamType) => () => (target: object, key: string | symbol | undefined, index: number) =>
  addParam(target, key, { index, type, pipes: [] });

export const Req = simpleParam("req");
export const Request = Req;
export const Next = simpleParam("next");
export const Ip = simpleParam("ip");

export function Res(options: { passthrough?: boolean } = {}) {
  return (target: object, key: string | symbol | undefined, index: number) =>
    addParam(target, key, { index, type: "res", pipes: [], passthrough: !!options.passthrough });
}
export const Response = Res;

/** A custom route parameter decorator, like @User(): the factory gets the data and the ExecutionContext. */
export function createParamDecorator<T = unknown>(factory: (data: T, ctx: unknown) => unknown) {
  return (dataOrPipe?: T | unknown, ...pipes: unknown[]) =>
    (target: object, key: string | symbol | undefined, index: number) => {
      const piped = isPipeLike(dataOrPipe) && typeof dataOrPipe !== "function";
      addParam(target, key, {
        index,
        type: "custom",
        data: piped ? undefined : dataOrPipe,
        pipes: piped ? [dataOrPipe, ...pipes] : pipes,
        factory: factory as ParamDef["factory"],
      });
    };
}

// ---------------------------------------------------------------- enhancers and metadata

function enhancer(key: string, check: string, label: string) {
  return (...items: unknown[]) =>
    (target: object, _key?: string | symbol, descriptor?: PropertyDescriptor) => {
      for (const item of items) {
        const ok = typeof item === "function" || (!!item && typeof item === "object" && typeof (item as Record<string, unknown>)[check] === "function");
        if (!ok) throw new Error(`Invalid ${label} passed to @Use${label[0].toUpperCase()}${label.slice(1)}s() decorator.`);
      }
      const holder = descriptor ? descriptor.value : target;
      defineMetadata(key, [...(getOwnMetadata<unknown[]>(key, holder) ?? []), ...items], holder);
    };
}

export const UseGuards = enhancer(META.guards, "canActivate", "guard");
export const UseInterceptors = enhancer(META.interceptors, "intercept", "interceptor");
export const UsePipes = enhancer(META.pipes, "transform", "pipe");
export const UseFilters = enhancer(META.filters, "catch", "filter");

export function Catch(...exceptions: unknown[]) {
  return (target: object) => {
    defineMetadata(META.catch, exceptions, target);
    defineMetadata(META.injectable, {}, target);
  };
}

/** Stores a value under a key on the class or on the handler, for guards and interceptors to read with Reflector. */
export function SetMetadata<V = unknown>(key: unknown, value: V) {
  const decorator = (target: object, _key?: string | symbol, descriptor?: PropertyDescriptor) => {
    defineMetadata(key, value, descriptor ? descriptor.value : target);
    return descriptor ?? target;
  };
  (decorator as unknown as { KEY: unknown }).KEY = key;
  return decorator;
}

/** Combines several decorators into one, e.g. @Auth("admin") = @SetMetadata + @UseGuards. */
export function applyDecorators(...decorators: ((target: object, key?: string | symbol, descriptor?: PropertyDescriptor) => unknown)[]) {
  return (target: object, key?: string | symbol, descriptor?: PropertyDescriptor) => {
    for (const d of decorators) d(target, key, descriptor);
  };
}
