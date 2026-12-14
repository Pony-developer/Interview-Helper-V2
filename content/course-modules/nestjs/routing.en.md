A **controller** is a class whose methods handle HTTP requests. The decorators on it build the routing table that Nest prints at startup.

```ts
@Controller("cats")              // prefix: every route of this class starts with /cats
export class CatsController {
  @Get()                         // GET    /cats
  findAll() {}

  @Get(":id")                    // GET    /cats/7
  findOne() {}

  @Post()                        // POST   /cats
  create() {}

  @Put(":id")                    // PUT    /cats/7   replace
  replace() {}

  @Patch(":id")                  // PATCH  /cats/7   change some fields
  update() {}

  @Delete(":id")                 // DELETE /cats/7
  remove() {}
}
```

There are also `@Options()`, `@Head()` and `@All()` (every method). The method name doesn't matter to Nest; the decorator does.

## Paths

The full path is `global prefix + controller prefix + method path`, with slashes normalized: `app.setGlobalPrefix("api")` plus `@Controller("cats")` plus `@Get(":id")` gives `/api/cats/:id`.

- `:name` is a **route parameter**: `/cats/:id` matches `/cats/7` and `/cats/abc`;
- a parameter can be optional: `:id?`;
- wildcards: `@Get("files/*")` matches any path below `/files/`;
- a decorator accepts an array: `@Get(["", "all"])`.

Matching is case-insensitive and ignores a trailing slash, like Express.

## Order matters

Routes are tried **in declaration order**, and the first that matches wins:

```ts
@Get(":id")
findOne(@Param("id") id: string) {}   // catches GET /cats/stats with id = "stats"

@Get("stats")
stats() {}                            // never reached
```

Declare static paths (`stats`, `latest`, `me`) **before** parameterized ones (`:id`). This is one of the most common bugs in Nest code reviews and interviews.

## Status codes

The default status is **200**, except **201** for `@Post()`. Change it with `@HttpCode()`:

```ts
@Delete(":id")
@HttpCode(204)                        // or HttpStatus.NO_CONTENT
remove(@Param("id") id: string) {
  this.catsService.remove(id);        // return nothing: the body is empty
}
```

`HttpStatus` is an enum of every code with readable names: `HttpStatus.CREATED`, `HttpStatus.NOT_FOUND`, `HttpStatus.UNPROCESSABLE_ENTITY`.

Errors aren't status codes you return: you **throw** an exception and Nest turns it into a response:

```ts
const cat = this.cats.find((c) => c.id === id);
if (!cat) throw new NotFoundException(`Cat ${id} not found`);
// 404 { "message": "Cat 7 not found", "error": "Not Found", "statusCode": 404 }
```

## Headers and redirects

```ts
@Get("report")
@Header("Cache-Control", "no-store")             // a fixed response header
report() {}

@Get("docs")
@Redirect("https://docs.nestjs.com", 301)
docs(@Query("version") version?: string) {
  if (version === "5") return { url: "https://docs.nestjs.com/v5/" }; // overrides the URL
}
```

For a header whose value is computed at run time, use the response object in passthrough mode (next lecture).

## Asynchronous handlers

A handler may return a value, a `Promise` or an RxJS `Observable`. Nest waits for it:

```ts
@Get()
async findAll(): Promise<Cat[]> {
  return this.catsService.findAll();   // the service queries the database
}
```

Never block the event loop in a handler: a slow synchronous loop freezes every other request of the process.

## Sub-domains and versions

Two features you'll meet in bigger APIs: `@Controller({ host: ":account.example.com" })` routes by host name, and **versioning** (`app.enableVersioning({ type: VersioningType.URI })` with `@Version("2")`) serves `/v1/cats` and `/v2/cats` from different handlers.

## The controller's job

A controller translates HTTP into method calls and back. It shouldn't contain SQL, business rules or calls to other services' APIs: those belong in providers, which you'll meet in the providers module. A good controller method is a few lines long.
