/** Starting applications of the NestJS playground, each with a few ready-made requests. */

export type SampleRequest = { label: string; method: string; url: string; headers?: string; body?: string };
export type NestSample = { code: string; requests: SampleRequest[] };

export const NEST_SAMPLE_KEYS = ["basics", "auth", "pipeline", "modules"] as const;
export type NestSampleKey = (typeof NEST_SAMPLE_KEYS)[number];

const basics = `import { Body, Controller, Delete, Get, HttpCode, Injectable, Module, NotFoundException, Param, ParseIntPipe, Patch, Post, Query, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { PartialType } from "@nestjs/mapped-types";
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from "class-validator";

// DTOs: ValidationPipe checks every request body against these rules.
class CreateCatDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  @Min(0)
  @Max(30)
  age: number;

  @IsOptional()
  @IsString()
  breed?: string;
}

class UpdateCatDto extends PartialType(CreateCatDto) {}

interface Cat extends CreateCatDto {
  id: number;
}

@Injectable()
class CatsService {
  private cats: Cat[] = [
    { id: 1, name: "Tom", age: 3, breed: "British" },
    { id: 2, name: "Luna", age: 1 },
  ];
  private nextId = 3;

  findAll(minAge = 0) {
    return this.cats.filter((c) => c.age >= minAge);
  }

  findOne(id: number) {
    const cat = this.cats.find((c) => c.id === id);
    if (!cat) throw new NotFoundException(\`Cat #\${id} not found\`);
    return cat;
  }

  create(dto: CreateCatDto) {
    const cat = { id: this.nextId++, ...dto };
    this.cats.push(cat);
    return cat;
  }

  update(id: number, dto: UpdateCatDto) {
    return Object.assign(this.findOne(id), dto);
  }

  remove(id: number) {
    this.findOne(id);
    this.cats = this.cats.filter((c) => c.id !== id);
  }
}

@Controller("cats")
class CatsController {
  constructor(private readonly catsService: CatsService) {}

  @Get()
  findAll(@Query("minAge") minAge?: number) {
    return this.catsService.findAll(minAge);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.catsService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCatDto) {
    console.log("Creating", dto);
    return this.catsService.create(dto);
  }

  @Patch(":id")
  update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdateCatDto) {
    return this.catsService.update(id, dto);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id", ParseIntPipe) id: number) {
    this.catsService.remove(id);
  }
}

@Module({
  controllers: [CatsController],
  providers: [CatsService],
})
class AppModule {}

const app = await NestFactory.create(AppModule);
app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
await app.listen(3000);
`;

const auth = `import { CanActivate, Controller, createParamDecorator, ExecutionContext, Get, Injectable, Module, SetMetadata, UnauthorizedException } from "@nestjs/common";
import { APP_GUARD, NestFactory, Reflector } from "@nestjs/core";

type User = { id: number; name: string; roles: string[] };

// Pretend tokens: in a real app a JWT would be verified here.
const TOKENS: Record<string, User> = {
  "alice-token": { id: 1, name: "Alice", roles: ["admin"] },
  "bob-token": { id: 2, name: "Bob", roles: ["user"] },
};

const IS_PUBLIC = "isPublic";
const Public = () => SetMetadata(IS_PUBLIC, true);
const Roles = Reflector.createDecorator<string[]>();

const CurrentUser = createParamDecorator((field: keyof User | undefined, ctx: ExecutionContext) => {
  const user = ctx.switchToHttp().getRequest().user as User;
  return field ? user[field] : user;
});

@Injectable()
class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;
    const request = context.switchToHttp().getRequest();
    const [type, token] = (request.headers.authorization ?? "").split(" ");
    const user = type === "Bearer" ? TOKENS[token] : undefined;
    if (!user) throw new UnauthorizedException("Send Authorization: Bearer alice-token or bob-token");
    request.user = user;
    return true;
  }
}

@Injectable()
class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride(Roles, [context.getHandler(), context.getClass()]);
    if (!roles) return true;
    const user = context.switchToHttp().getRequest().user as User;
    return roles.some((role) => user.roles.includes(role));
  }
}

@Controller()
class AppController {
  @Public()
  @Get("health")
  health() {
    return { status: "ok" };
  }

  @Get("profile")
  profile(@CurrentUser() user: User) {
    return user;
  }

  @Get("admin/reports")
  @Roles(["admin"])
  reports(@CurrentUser("name") name: string) {
    return { reports: ["sales", "churn"], requestedBy: name };
  }
}

@Module({
  controllers: [AppController],
  // Global guards that can inject other providers: registered as APP_GUARD, run in this order.
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
class AppModule {}

const app = await NestFactory.create(AppModule);
await app.listen(3000);
`;

const pipeline = `import { ArgumentsHost, CallHandler, Catch, Controller, ExceptionFilter, ExecutionContext, Get, HttpException, Injectable, Module, NestInterceptor, NestMiddleware, Param, ParseIntPipe, UseInterceptors } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { map, tap } from "rxjs";

// Watch the console: every request walks middleware → guards → interceptors → pipes → handler → filters.

@Injectable()
class LoggerMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    console.log(\`1. middleware: \${req.method} \${req.url}\`);
    next();
  }
}

@Injectable()
class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const handler = context.getHandler().name;
    console.log(\`2. interceptor before \${handler}()\`);
    return next.handle().pipe(
      tap(() => console.log("5. interceptor after the handler")),
      map((data) => ({ data, at: "2026-01-01T00:00:00.000Z" })),
    );
  }
}

@Catch(HttpException)
class HttpErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest();
    const status = exception.getStatus();
    console.log(\`!  filter caught \${status}\`);
    ctx.getResponse().status(status).json({ statusCode: status, path: request.url, error: exception.getResponse() });
  }
}

@Controller("orders")
@UseInterceptors(TimingInterceptor)
class OrdersController {
  private orders = [
    { id: 1, total: 120 },
    { id: 2, total: 75 },
  ];

  @Get()
  findAll() {
    console.log("4. handler findAll()");
    return this.orders;
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    console.log(\`3. pipe turned the id into the number \${id}\`);
    console.log("4. handler findOne()");
    const order = this.orders.find((o) => o.id === id);
    if (!order) throw new HttpException("Order not found", 404);
    return order;
  }

  @Get("crash/now")
  crash() {
    throw new Error("Something unexpected");
  }
}

@Module({ controllers: [OrdersController] })
class AppModule {
  configure(consumer: any) {
    consumer.apply(LoggerMiddleware).forRoutes(OrdersController);
  }
}

const app = await NestFactory.create(AppModule);
app.useGlobalFilters(new HttpErrorFilter());
await app.listen(3000);
`;

const modules = `import { Controller, Get, Global, Inject, Injectable, Module, OnApplicationBootstrap, OnModuleInit, Scope } from "@nestjs/common";
import { ConfigModule, ConfigService, registerAs } from "@nestjs/config";
import { NestFactory, REQUEST } from "@nestjs/core";

const databaseConfig = registerAs("database", () => ({ host: "localhost", port: 5432 }));

// A dynamic module: forRoot() returns the providers this module needs, built from options.
const CACHE_OPTIONS = "CACHE_OPTIONS";

@Injectable()
class CacheService {
  private store = new Map<string, unknown>();
  constructor(@Inject(CACHE_OPTIONS) private readonly options: { ttl: number }) {}
  get ttl() {
    return this.options.ttl;
  }
  set(key: string, value: unknown) {
    this.store.set(key, value);
  }
  get(key: string) {
    return this.store.get(key);
  }
}

@Global()
@Module({})
class CacheModule {
  static forRoot(options: { ttl: number }) {
    return {
      module: CacheModule,
      providers: [{ provide: CACHE_OPTIONS, useValue: options }, CacheService],
      exports: [CacheService],
    };
  }
}

@Injectable()
class UsersService implements OnModuleInit {
  constructor(private readonly cache: CacheService) {}
  onModuleInit() {
    console.log("UsersService.onModuleInit: seeding the cache");
    this.cache.set("user:1", { id: 1, name: "Ada" });
  }
  find(id: number) {
    return this.cache.get(\`user:\${id}\`) ?? null;
  }
}

// REQUEST scope: a new instance for every request.
let requestNumber = 0;
@Injectable({ scope: Scope.REQUEST })
class RequestInfo {
  readonly number = ++requestNumber;
  constructor(@Inject(REQUEST) private readonly request: any) {}
  get path() {
    return this.request.path;
  }
}

@Controller("users")
class UsersController {
  constructor(
    private readonly users: UsersService,
    private readonly info: RequestInfo,
  ) {}

  @Get("1")
  first() {
    return { user: this.users.find(1), request: this.info.number, path: this.info.path };
  }
}

@Module({ controllers: [UsersController], providers: [UsersService, RequestInfo] })
class UsersModule {}

@Controller("config")
class ConfigController {
  constructor(
    private readonly config: ConfigService,
    @Inject(databaseConfig.KEY) private readonly db: { host: string; port: number },
    private readonly cache: CacheService,
  ) {}

  @Get()
  show() {
    return { appName: this.config.get("appName"), dbPort: this.config.get("database.port"), db: this.db, cacheTtl: this.cache.ttl };
  }
}

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, load: [() => ({ appName: "Playground" }), databaseConfig] }), CacheModule.forRoot({ ttl: 60 }), UsersModule],
  controllers: [ConfigController],
})
class AppModule implements OnApplicationBootstrap {
  onApplicationBootstrap() {
    console.log("AppModule.onApplicationBootstrap: everything is ready");
  }
}

const app = await NestFactory.create(AppModule);
app.setGlobalPrefix("api");
await app.listen(3000);
`;

export const NEST_SAMPLES: Record<NestSampleKey, NestSample> = {
  basics: {
    code: basics,
    requests: [
      { label: "GET /cats", method: "GET", url: "/cats" },
      { label: "GET /cats/1", method: "GET", url: "/cats/1" },
      { label: "GET /cats/abc", method: "GET", url: "/cats/abc" },
      { label: "POST /cats", method: "POST", url: "/cats", body: '{\n  "name": "Felix",\n  "age": 2\n}' },
      { label: "POST invalid", method: "POST", url: "/cats", body: '{\n  "name": "",\n  "age": 99,\n  "isAdmin": true\n}' },
      { label: "PATCH /cats/2", method: "PATCH", url: "/cats/2", body: '{\n  "age": 2\n}' },
      { label: "DELETE /cats/1", method: "DELETE", url: "/cats/1" },
    ],
  },
  auth: {
    code: auth,
    requests: [
      { label: "GET /health", method: "GET", url: "/health" },
      { label: "GET /profile", method: "GET", url: "/profile" },
      { label: "Alice: /profile", method: "GET", url: "/profile", headers: "Authorization: Bearer alice-token" },
      { label: "Alice: reports", method: "GET", url: "/admin/reports", headers: "Authorization: Bearer alice-token" },
      { label: "Bob: reports", method: "GET", url: "/admin/reports", headers: "Authorization: Bearer bob-token" },
    ],
  },
  pipeline: {
    code: pipeline,
    requests: [
      { label: "GET /orders", method: "GET", url: "/orders" },
      { label: "GET /orders/2", method: "GET", url: "/orders/2" },
      { label: "GET /orders/7", method: "GET", url: "/orders/7" },
      { label: "GET /orders/x", method: "GET", url: "/orders/x" },
      { label: "GET crash", method: "GET", url: "/orders/crash/now" },
    ],
  },
  modules: {
    code: modules,
    requests: [
      { label: "GET /api/config", method: "GET", url: "/api/config" },
      { label: "GET /api/users/1", method: "GET", url: "/api/users/1" },
      { label: "GET /users/1", method: "GET", url: "/users/1" },
    ],
  },
};
