## Creating a project

Nest has a command-line tool that generates projects and code:

```bash
npm i -g @nestjs/cli
nest new notes-api        # asks for npm, yarn or pnpm
cd notes-api
npm run start:dev         # watch mode: restarts on every change
```

Open `http://localhost:3000` and you get `Hello World!`. The project looks like this:

```text
src/
  app.controller.ts        a controller with one route
  app.controller.spec.ts   its unit test
  app.service.ts           a provider
  app.module.ts            the root module
  main.ts                  the entry point
test/
  app.e2e-spec.ts          an end-to-end test with supertest
nest-cli.json, tsconfig.json, package.json
```

The convention is **one class per file** and file names like `cats.controller.ts`, `cats.service.ts`, `cats.module.ts`, grouped by feature in folders such as `src/cats/`.

## main.ts: the bootstrap

```ts
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

`NestFactory.create()` reads the module graph that starts at `AppModule`, creates every provider and controller in the right order (dependencies first) and wraps them in an HTTP application. `listen()` starts the server. In between you configure the application as a whole:

```ts
app.setGlobalPrefix("api");                       // every route starts with /api
app.useGlobalPipes(new ValidationPipe());         // validate every request body
app.enableCors();                                 // allow browsers from other origins
```

When it starts, Nest logs what it did:

```text
[Nest] LOG [NestFactory] Starting Nest application...
[Nest] LOG [InstanceLoader] AppModule dependencies initialized
[Nest] LOG [RoutesResolver] AppController {/}:
[Nest] LOG [RouterExplorer] Mapped {/, GET} route
[Nest] LOG [NestApplication] Nest application successfully started
```

Read this log when a route returns 404: if it isn't in the "Mapped" lines, Nest doesn't know about it (usually the controller isn't listed in a module).

## The root module, a controller and a service

```ts
// app.service.ts
@Injectable()
export class AppService {
  getHello(): string {
    return "Hello World!";
  }
}

// app.controller.ts
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}

// app.module.ts
@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

Three things make this work:

1. `@Controller()` marks a class whose methods handle routes; `@Get()` maps a method to `GET /`.
2. `@Injectable()` marks a class Nest can create and inject.
3. The module **lists** both. A class that isn't listed in any module doesn't exist for Nest, even if it's decorated.

## What a handler returns

You don't call `res.json()`. Whatever a handler returns becomes the response:

- an object or an array is sent as **JSON**;
- a string or a number is sent as text;
- a `Promise` is awaited first, so `async` handlers just work;
- the status is **200**, or **201** for `@Post()`, unless you change it with `@HttpCode()`.

Throwing `new NotFoundException()` sends a 404 with a JSON error body. You'll see all of this in the next module.

## Generating code

```bash
nest generate module cats        # nest g mo cats
nest generate controller cats    # nest g co cats
nest generate service cats       # nest g s cats
nest generate resource cats      # all of the above + DTOs, entity and CRUD stubs
```

The CLI also adds the new controller and service to the right module, which saves you from the most common beginner mistake.

## Scripts you'll use

| Script | What it does |
| --- | --- |
| `npm run start:dev` | run with watch mode |
| `npm run build` | compile to `dist/` with `tsc` (or SWC) |
| `npm run start:prod` | run `node dist/main` |
| `npm test` / `npm run test:e2e` | unit tests / end-to-end tests with Jest |
| `npm run lint` | ESLint with the Nest preset |

In production you run the compiled JavaScript (`node dist/main`), not the TypeScript.
