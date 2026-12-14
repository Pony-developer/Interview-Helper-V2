/**
 * Smaller packages around Nest: @nestjs/mapped-types (PartialType…), @nestjs/config, ClassSerializerInterceptor,
 * no-op @nestjs/swagger decorators, and supertest's request(app.getHttpServer()).
 */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-function-type */
import { map } from "rxjs";
import { STATUS_TEXT } from "./exceptions";
import type { RawRequest, RawResponse } from "./http";
import { defineMetadata, getMetadata } from "./reflect";
import { copyTransformMeta, instanceToPlain } from "./transformer";
import { copyRules, propertiesOf } from "./validator";

// ------------------------------------------------------------ mapped types

function mapped(bases: Function[], keep: (key: string) => boolean, optional: boolean, label: string) {
  const Mapped = class {} as any;
  Object.defineProperty(Mapped, "name", { value: `${label}${bases.map((b) => b.name).join("")}` });
  for (const base of bases) {
    copyRules(base, Mapped, keep, optional);
    copyTransformMeta(base, Mapped, keep);
    for (const key of propertiesOf(base).filter(keep))
      defineMetadata("design:type", getMetadata("design:type", base.prototype, key), Mapped.prototype, key);
  }
  return Mapped as new () => any;
}

export const PartialType = (base: Function) => mapped([base], () => true, true, "Partial");
export const PickType = (base: Function, keys: readonly string[]) => mapped([base], (k) => keys.includes(k), false, "Pick");
export const OmitType = (base: Function, keys: readonly string[]) => mapped([base], (k) => !keys.includes(k), false, "Omit");
export const IntersectionType = (...bases: Function[]) => mapped(bases, () => true, false, "Intersection");

// ------------------------------------------------------------ @nestjs/config

export class ConfigService {
  constructor(private readonly internalConfig: Record<string, unknown> = {}) {}

  get<T = any>(path: string, defaultValue?: T): T {
    const value = path.split(".").reduce<any>((o, k) => (o == null ? undefined : o[k]), this.internalConfig);
    return (value === undefined ? defaultValue : value) as T;
  }

  getOrThrow<T = any>(path: string, defaultValue?: T): T {
    const value = this.get(path, defaultValue);
    if (value === undefined) throw new TypeError(`Configuration key "${path}" does not exist`);
    return value;
  }
}

type ConfigFactory = (() => Record<string, unknown>) & { KEY?: string; namespace?: string };

/** A namespaced configuration: inject it with @Inject(databaseConfig.KEY). */
export function registerAs(namespace: string, factory: () => Record<string, unknown>): ConfigFactory {
  const fn: ConfigFactory = () => factory();
  fn.KEY = `CONFIGURATION(${namespace})`;
  fn.namespace = namespace;
  return fn;
}

export class ConfigModule {
  /** The sandbox has no .env file or process.env: configuration comes from `load` factories. */
  static forRoot(options: { isGlobal?: boolean; load?: ConfigFactory[]; envFilePath?: string | string[]; ignoreEnvFile?: boolean; cache?: boolean } = {}) {
    const config: Record<string, unknown> = {};
    const providers: { provide: unknown; useValue: unknown }[] = [];
    for (const factory of options.load ?? []) {
      const value = factory();
      if (factory.namespace) {
        config[factory.namespace] = value;
        providers.push({ provide: factory.KEY, useValue: value });
      } else Object.assign(config, value);
    }
    return {
      module: ConfigModule,
      global: !!options.isGlobal,
      providers: [{ provide: ConfigService, useValue: new ConfigService(config) }, ...providers],
      exports: [ConfigService, ...providers.map((p) => p.provide)],
    };
  }

  static forFeature(factory: ConfigFactory) {
    const value = factory();
    return { module: ConfigModule, providers: [{ provide: factory.KEY, useValue: value }], exports: [factory.KEY] };
  }
}

// ------------------------------------------------------------ serialization

export class ClassSerializerInterceptor {
  constructor(
    protected readonly reflector?: unknown,
    protected readonly defaultOptions: Record<string, unknown> = {},
  ) {}
  intercept(_ctx: unknown, next: { handle(): any }) {
    return next.handle().pipe(map((res: unknown) => this.serialize(res)));
  }
  serialize(response: unknown) {
    return response !== null && typeof response === "object" ? instanceToPlain(response, this.defaultOptions) : response;
  }
}

export const SerializeOptions = () => () => {};

// ------------------------------------------------------------ @nestjs/swagger (documentation only: no-ops)

const noop = () => () => {};
export const swagger = {
  ApiProperty: noop,
  ApiPropertyOptional: noop,
  ApiHideProperty: noop,
  ApiTags: noop,
  ApiOperation: noop,
  ApiResponse: noop,
  ApiOkResponse: noop,
  ApiCreatedResponse: noop,
  ApiNotFoundResponse: noop,
  ApiBadRequestResponse: noop,
  ApiUnauthorizedResponse: noop,
  ApiForbiddenResponse: noop,
  ApiBearerAuth: noop,
  ApiParam: noop,
  ApiQuery: noop,
  ApiBody: noop,
  ApiExcludeEndpoint: noop,
  PartialType,
  PickType,
  OmitType,
  IntersectionType,
  DocumentBuilder: class {
    setTitle() {
      return this;
    }
    setDescription() {
      return this;
    }
    setVersion() {
      return this;
    }
    addBearerAuth() {
      return this;
    }
    addTag() {
      return this;
    }
    build() {
      return {};
    }
  },
  SwaggerModule: { createDocument: () => ({}), setup: () => {} },
};

// ------------------------------------------------------------ supertest

type Server = { __handle(raw: RawRequest): Promise<RawResponse> };
export type TestResponse = { status: number; statusCode: number; body: any; text: string; headers: Record<string, string>; header: Record<string, string>; type: string; ok: boolean };

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

class TestRequest implements PromiseLike<TestResponse> {
  private readonly headers: Record<string, string> = {};
  private body: unknown;
  private queryParams: Record<string, string> = {};
  private readonly checks: ((res: TestResponse) => void)[] = [];

  constructor(
    private readonly server: Server,
    private readonly method: string,
    private readonly url: string,
  ) {}

  set(field: string | Record<string, string>, value?: string) {
    if (typeof field === "object") for (const [k, v] of Object.entries(field)) this.headers[k.toLowerCase()] = v;
    else this.headers[field.toLowerCase()] = String(value);
    return this;
  }
  auth(user: string, password: string) {
    return this.set("authorization", `Basic ${btoa(`${user}:${password}`)}`);
  }
  send(body: unknown) {
    this.body = body && typeof body === "object" && this.body && typeof this.body === "object" ? { ...this.body, ...body } : body;
    return this;
  }
  query(params: Record<string, string | number | boolean>) {
    for (const [k, v] of Object.entries(params)) this.queryParams[k] = String(v);
    return this;
  }
  expect(a: number | string | ((res: TestResponse) => void) | Record<string, unknown>, b?: unknown) {
    if (typeof a === "function") this.checks.push(a);
    else if (typeof a === "number") {
      this.checks.push((res) => {
        if (res.status !== a) throw new Error(`expected ${a} "${STATUS_TEXT[a] ?? ""}", got ${res.status} "${STATUS_TEXT[res.status] ?? ""}"`);
      });
      if (b !== undefined) this.expectBody(b);
    } else if (typeof a === "string" && b !== undefined) {
      this.checks.push((res) => {
        const actual = res.headers[a.toLowerCase()];
        const ok = b instanceof RegExp ? b.test(actual ?? "") : actual === b;
        if (!ok) throw new Error(`expected "${a}" of "${String(b)}", got "${actual}"`);
      });
    } else this.expectBody(a);
    return this;
  }
  private expectBody(expected: unknown) {
    this.checks.push((res) => {
      const actual = typeof expected === "string" ? res.text : res.body;
      if (!sameJson(actual, expected)) throw new Error(`expected ${JSON.stringify(expected)} response body, got ${JSON.stringify(actual)}`);
    });
  }

  async end(): Promise<TestResponse> {
    const qs = new URLSearchParams(this.queryParams).toString();
    const url = qs ? `${this.url}${this.url.includes("?") ? "&" : "?"}${qs}` : this.url;
    const raw = await this.server.__handle({ method: this.method, url, headers: this.headers, body: this.body });
    const type = (raw.headers["content-type"] ?? "").split(";")[0];
    const res: TestResponse = {
      status: raw.status,
      statusCode: raw.status,
      body: type.includes("json") ? raw.body : {},
      text: raw.text,
      headers: raw.headers,
      header: raw.headers,
      type,
      ok: raw.status < 400,
    };
    for (const check of this.checks) check(res);
    return res;
  }

  then<A = TestResponse, B = never>(onfulfilled?: ((value: TestResponse) => A | PromiseLike<A>) | null, onrejected?: ((reason: unknown) => B | PromiseLike<B>) | null) {
    return this.end().then(onfulfilled, onrejected);
  }
  catch<B = never>(onrejected?: (reason: unknown) => B | PromiseLike<B>) {
    return this.end().catch(onrejected);
  }
}

/** request(app.getHttpServer()).get("/cats").expect(200): sends the request to the application in memory. */
export function request(target: unknown) {
  const t = target as { getHttpServer?: () => Server } & Partial<Server>;
  const server = typeof t?.getHttpServer === "function" ? t.getHttpServer() : (t as Server);
  if (!server || typeof server.__handle !== "function") throw new Error("request() expects app.getHttpServer() of a Nest application.");
  const make = (method: string) => (url: string) => new TestRequest(server, method, url);
  return { get: make("GET"), post: make("POST"), put: make("PUT"), patch: make("PATCH"), delete: make("DELETE"), del: make("DELETE"), head: make("HEAD"), options: make("OPTIONS") };
}
