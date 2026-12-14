import { describe, expect, it } from "vitest";
import { createNestRuntime } from "@/lib/nest-sim";
import type { NestApplication } from "@/lib/nest-sim/application";
import { NEST_SAMPLE_KEYS, NEST_SAMPLES } from "@/lib/nest-sim/samples";
import { rewriteModules, usesNestSim } from "@/lib/nest-sim/transform";
import { runJs } from "@/lib/runner/js";
import { transpileTs } from "@/lib/runner/ts";

/** Compiles and runs a one-file Nest program the way the learner's browser does, and returns what it printed. */
async function run(source: string) {
  const compiled = await transpileTs(source);
  if (!compiled.ok) throw new Error(compiled.message);
  expect(compiled.nest).toBe(true);
  const result = await runJs(compiled.code, undefined, ({ print }) => ({ __nestRequire: createNestRuntime({ print }).require }));
  if (result.status !== "ok") throw new Error(JSON.stringify(result));
  return { output: result.output.trimEnd(), error: result.error };
}

const HEAD = `import { Body, Controller, Get, Injectable, Module, Param, ParseIntPipe, Post, NotFoundException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
`;

const boot = `const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
const app = moduleRef.createNestApplication();
`;

describe("transform", () => {
  it("detects Nest programs", () => {
    expect(usesNestSim(`import { Module } from "@nestjs/common";`)).toBe(true);
    expect(usesNestSim(`const x = "@nestjs/common";`)).toBe(false);
  });
  it("rewrites imports and exports", () => {
    const out = rewriteModules(`import * as request from "supertest";\nimport X, { a, b as c } from "m";\nexport class A {}\nexport { A };`);
    expect(out).toContain(`const request = __nestRequire("supertest");`);
    expect(out).toContain(`const X = __nestRequire("m").default; const { a, b: c } = __nestRequire("m");`);
    expect(out).toContain("class A {}");
    expect(out).not.toContain("export");
  });
});

describe("NestJS simulator", () => {
  it("routes requests to controllers with injected services", async () => {
    const { output, error } = await run(`${HEAD}
@Injectable()
class CatsService {
  private cats = [{ id: 1, name: "Tom" }];
  findOne(id: number) {
    const cat = this.cats.find((c) => c.id === id);
    if (!cat) throw new NotFoundException(\`Cat #\${id} not found\`);
    return cat;
  }
  create(name: string) {
    const cat = { id: this.cats.length + 1, name };
    this.cats.push(cat);
    return cat;
  }
}

@Controller("cats")
class CatsController {
  constructor(private readonly cats: CatsService) {}
  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.cats.findOne(id);
  }
  @Post()
  create(@Body("name") name: string) {
    return this.cats.create(name);
  }
}

@Module({ controllers: [CatsController], providers: [CatsService] })
class AppModule {}

${boot}await app.init();
const server = app.getHttpServer();
for (const res of [
  await request(server).get("/cats/1"),
  await request(server).post("/cats").send({ name: "Felix" }),
  await request(server).get("/cats/9"),
  await request(server).get("/cats/abc"),
  await request(server).get("/dogs"),
]) console.log(res.status, JSON.stringify(res.body));
`);
    expect(error).toBeNull();
    expect(output).toBe(
      [
        `200 {"id":1,"name":"Tom"}`,
        `201 {"id":2,"name":"Felix"}`,
        `404 {"message":"Cat #9 not found","error":"Not Found","statusCode":404}`,
        `400 {"message":"Validation failed (numeric string is expected)","error":"Bad Request","statusCode":400}`,
        `404 {"message":"Cannot GET /dogs","error":"Not Found","statusCode":404}`,
      ].join("\n"),
    );
  });

  it("explains a missing provider like Nest does", async () => {
    const { output } = await run(`${HEAD}
@Injectable() class Db {}
@Injectable() class UsersService { constructor(private db: Db) {} }
@Module({ providers: [UsersService] })
class AppModule {}
try { ${boot} } catch (e) { console.log((e as Error).message.split("\\n")[0]); }
`);
    expect(output).toBe(
      "Nest can't resolve dependencies of the UsersService (?). Please make sure that the argument Db at index [0] is available in the AppModule context.",
    );
  });

  it("validates DTOs with ValidationPipe and mapped types", async () => {
    const { output } = await run(`import { Body, Controller, Module, Patch, Post, ValidationPipe } from "@nestjs/common";
import { PartialType } from "@nestjs/mapped-types";
import { NestFactory } from "@nestjs/core";
import { IsInt, IsNotEmpty, IsString, Min } from "class-validator";
import request from "supertest";

class CreateCatDto {
  @IsString() @IsNotEmpty() name: string;
  @IsInt() @Min(0) age: number;
}
class UpdateCatDto extends PartialType(CreateCatDto) {}

@Controller("cats")
class CatsController {
  @Post() create(@Body() dto: CreateCatDto) { return { created: dto, isDto: dto instanceof CreateCatDto }; }
  @Patch() update(@Body() dto: UpdateCatDto) { return dto; }
}
@Module({ controllers: [CatsController] })
class AppModule {}

const app = await NestFactory.create(AppModule, { logger: false });
app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
await app.init();
const s = app.getHttpServer();
console.log(JSON.stringify((await request(s).post("/cats").send({ name: "", age: -1 })).body.message));
console.log(JSON.stringify((await request(s).post("/cats").send({ name: "Tom", age: 2, admin: true })).body.message));
console.log(JSON.stringify((await request(s).post("/cats").send({ name: "Tom", age: 2 })).body));
console.log(JSON.stringify((await request(s).patch("/cats").send({ age: 3 })).body));
`);
    expect(output.split("\n")).toEqual([
      `["name should not be empty","age must not be less than 0"]`,
      `["property admin should not exist"]`,
      `{"created":{"name":"Tom","age":2},"isDto":true}`,
      `{"age":3}`,
    ]);
  });

  it("runs middleware, guards, interceptors, pipes and filters in Nest's order", async () => {
    const { output } = await run(`import { Catch, Controller, Get, HttpException, Injectable, Module, Query, UseFilters, UseGuards, UseInterceptors, SetMetadata } from "@nestjs/common";
import { NestFactory, Reflector } from "@nestjs/core";
import { tap, map } from "rxjs";
import request from "supertest";

@Injectable() class RolesGuard {
  constructor(private reflector: Reflector) {}
  canActivate(ctx: any) {
    const roles = this.reflector.get<string[]>("roles", ctx.getHandler()) ?? [];
    console.log("guard", roles.join());
    return roles.length === 0 || ctx.switchToHttp().getRequest().headers["x-role"] === roles[0];
  }
}
class Wrap { intercept(_ctx: any, next: any) { console.log("before"); return next.handle().pipe(tap(() => console.log("after")), map((data) => ({ data }))); } }
const Trim = { transform: (v: unknown) => { console.log("pipe"); return String(v).trim(); } };
@Catch(HttpException) class Teapot { catch(e: HttpException, host: any) { host.switchToHttp().getResponse().status(418).json({ caught: e.message }); } }

@Controller("x") @UseGuards(RolesGuard) @UseInterceptors(Wrap) @UseFilters(Teapot)
class XController {
  @Get() @SetMetadata("roles", ["admin"]) get(@Query("q", Trim) q: string) { console.log("handler"); return q; }
}
@Module({ controllers: [XController] })
class AppModule { configure(consumer: any) { consumer.apply((req: any, res: any, next: any) => { console.log("middleware"); next(); }).forRoutes("*"); } }

const app = await NestFactory.create(AppModule, { logger: false });
await app.init();
const ok = await request(app.getHttpServer()).get("/x?q=%20hi%20").set("x-role", "admin");
console.log(ok.status, JSON.stringify(ok.body));
const no = await request(app.getHttpServer()).get("/x");
console.log(no.status, JSON.stringify(no.body));
`);
    expect(output.split("\n")).toEqual([
      "middleware",
      "guard admin",
      "before",
      "pipe",
      "handler",
      "after",
      `200 {"data":"hi"}`,
      "middleware",
      "guard admin",
      `418 {"caught":"Forbidden resource"}`,
    ]);
  });

  it("supports custom providers, scopes, lifecycle hooks and testing overrides", async () => {
    const { output } = await run(`import { Inject, Injectable, Module, Scope, OnModuleInit, Controller, Get } from "@nestjs/common";
import { REQUEST } from "@nestjs/core";
import { Test } from "@nestjs/testing";
import request from "supertest";

const CONFIG = "CONFIG";
@Injectable() class Clock { now() { return "real"; } }
@Injectable({ scope: Scope.REQUEST }) class Ctx { constructor(@Inject(REQUEST) public req: any) {} }
let created = 0;
@Injectable() class Greeter implements OnModuleInit {
  constructor(@Inject(CONFIG) private cfg: { greeting: string }, private clock: Clock) {}
  onModuleInit() { console.log("init", this.cfg.greeting); }
  greet() { return this.cfg.greeting + " " + this.clock.now(); }
}
@Controller() class C {
  constructor(private ctx: Ctx, private greeter: Greeter) { created++; }
  @Get() get() { return this.greeter.greet() + " " + this.ctx.req.path; }
}
@Module({ controllers: [C], providers: [Greeter, Clock, Ctx, { provide: CONFIG, useFactory: async () => ({ greeting: "hi" }) }] })
class AppModule {}

const ref = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(Clock).useValue({ now: () => "fake" }).compile();
console.log(ref.get(Greeter).greet());
const app = ref.createNestApplication();
await app.init();
await request(app.getHttpServer()).get("/");
const res = await request(app.getHttpServer()).get("/");
console.log(res.text, created);
`);
    expect(output.split("\n")).toEqual(["hi fake", "init hi", "hi fake / 2"]);
  });
});

describe("NestJS playground samples", () => {
  it.each(NEST_SAMPLE_KEYS)("%s starts and answers its ready-made requests", async (key) => {
    const sample = NEST_SAMPLES[key];
    const compiled = await transpileTs(sample.code);
    if (!compiled.ok) throw new Error(compiled.message);
    let app: NestApplication | null = null;
    const logs: string[] = [];
    const result = await runJs(compiled.code, undefined, () => ({
      __nestRequire: createNestRuntime({ print: (...a) => logs.push(a.join(" ")), onListen: (a) => (app = a) }).require,
    }));
    expect(result).toMatchObject({ status: "ok", error: null });
    expect(app).not.toBeNull();
    const statuses: number[] = [];
    for (const r of sample.requests) {
      const headers = Object.fromEntries((r.headers ?? "").split("\n").filter(Boolean).map((l) => l.split(": ")));
      const res = await app!.getHttpServer().__handle({ method: r.method, url: r.url, headers, body: r.body ? JSON.parse(r.body) : undefined });
      statuses.push(res.status);
    }
    expect(statuses).toEqual(
      {
        basics: [200, 200, 400, 201, 400, 200, 204],
        auth: [200, 401, 200, 200, 403],
        pipeline: [200, 200, 404, 400, 500],
        modules: [200, 200, 404],
      }[key],
    );
  });
});
