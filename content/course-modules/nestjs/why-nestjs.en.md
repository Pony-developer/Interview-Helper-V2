**NestJS** is a framework for building server-side applications on Node.js in TypeScript. It doesn't replace Express: by default it runs **on top of Express** (or Fastify, if you switch the adapter) and adds what plain Express leaves to every team to invent: a structure for the code, dependency injection, and a clear place for validation, authentication, logging and error handling.

## The problem it solves

An Express application starts small and pleasant:

```ts
const app = express();
app.get("/cats/:id", async (req, res) => {
  const cat = await db.query("select * from cats where id = $1", [req.params.id]);
  if (!cat) return res.status(404).json({ message: "Not found" });
  res.json(cat);
});
```

A year later it has two hundred routes, and every team member has put the database code, validation and permission checks in a different place. Testing a route means starting the database, because the handler creates its own connection. Nest's answer is a fixed architecture, borrowed from Angular and from enterprise frameworks such as Spring and ASP.NET Core:

```ts
@Controller("cats")
export class CatsController {
  constructor(private readonly catsService: CatsService) {}

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.catsService.findOne(id);
  }
}
```

The controller only maps HTTP to a method call. The `CatsService` holds the logic and is **injected**: Nest creates it and passes it to the constructor. In a test you pass a fake instead.

## The three building blocks

| Block | Decorator | Job |
| --- | --- | --- |
| **Module** | `@Module()` | Groups the controllers and providers of one feature and declares what it shares with other modules |
| **Controller** | `@Controller()` | Receives requests on its routes and returns responses |
| **Provider** | `@Injectable()` | Anything Nest can create and inject: services, repositories, factories, helpers |

Around them sits the **request pipeline**, with a dedicated tool for each cross-cutting job:

- **middleware**: runs first, like in Express (logging, CORS, cookies);
- **guards**: decide whether a request may continue (authentication, roles);
- **interceptors**: wrap the handler (timing, caching, changing the response);
- **pipes**: validate and transform the input (`ParseIntPipe`, `ValidationPipe`);
- **exception filters**: turn errors into HTTP responses.

You'll meet each of them in this course.

## Decorators and metadata

Nest code is full of decorators: `@Controller`, `@Get`, `@Injectable`, `@Body`. A decorator here doesn't change the behaviour of a class by itself; it **attaches metadata** that Nest reads when the application starts: "this method handles `GET /cats/:id`", "the first parameter comes from the route". This is why Nest projects compile with two TypeScript options:

```json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

The second one makes the compiler store the **types of constructor parameters**. That's how Nest knows that `CatsController` needs a `CatsService`: it reads the type, not the parameter name.

## Why teams choose Nest

- **Consistency.** Every Nest project looks alike, so a new developer finds the code on day one.
- **Testability.** Dependency injection makes replacing a database or an HTTP client in tests trivial.
- **Batteries included.** Official packages for configuration, validation, OpenAPI documentation, TypeORM, Prisma and Mongoose, queues, caching, WebSockets, GraphQL and microservices.
- **TypeScript first.** Types flow from the DTO of a request to the service and the database.

The costs are real too: more files and boilerplate than a small Express app needs, a learning curve around DI and decorators, and some "magic" that you must understand to debug. For a two-route prototype, Express or Fastify alone are fine. For a product that a team will grow for years, the structure pays off.

## Nest and other frameworks

| | Express | Fastify | NestJS |
| --- | --- | --- | --- |
| Kind | minimal HTTP library | fast minimal HTTP library | full framework on top of either |
| Structure | your own | your own | modules, controllers, providers |
| DI | none | none | built in |
| Validation | add a library | JSON Schema | pipes + class-validator |

If you know ASP.NET Core or Spring, Nest will feel familiar: controllers with attribute routing, constructor injection, middleware and filters.

## How practices work in this course

Every practice is a small Nest application in one file. Your browser runs it on a **NestJS simulator**: it supports the decorators and packages a typical service uses (`@nestjs/common`, `@nestjs/core`, `@nestjs/testing`, `@nestjs/config`, `class-validator`, `class-transformer`, `rxjs` and `supertest`), and requests never leave the page. The end of each practice starts the application and sends it requests; you pass when the printed responses match the expected output.

Want to experiment freely? Open the [NestJS playground](/nest-playground): start an application and send it any request you like.
