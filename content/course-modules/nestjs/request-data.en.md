Handlers don't read `req` by hand. **Parameter decorators** tell Nest what to pass into each argument.

| Decorator | Gives you | Express equivalent |
| --- | --- | --- |
| `@Param("id")` / `@Param()` | one route parameter / all of them | `req.params.id` / `req.params` |
| `@Query("page")` / `@Query()` | one query parameter / all of them | `req.query.page` |
| `@Body("name")` / `@Body()` | one field / the whole parsed body | `req.body` |
| `@Headers("authorization")` | a header (lower-case name) | `req.headers.authorization` |
| `@Ip()` | the client address | `req.ip` |
| `@Req()` | the whole request object | `req` |
| `@Res()` | the response object | `res` |

```ts
@Get(":id")
findOne(@Param("id") id: string, @Query("expand") expand?: string) {
  return this.catsService.findOne(Number(id), expand === "owner");
}
```

## Everything arrives as a string

Route and query parameters are **always strings** (or arrays of strings: `?tag=a&tag=b` gives `["a", "b"]`). Writing `id: number` doesn't convert anything: TypeScript types are erased at run time. Convert with a **pipe**:

```ts
@Get(":id")
findOne(@Param("id", ParseIntPipe) id: number) {}   // "7" → 7, "abc" → 400 Bad Request
```

`ParseIntPipe`, `ParseBoolPipe`, `ParseUUIDPipe`, `ParseEnumPipe`, `ParseArrayPipe` and `DefaultValuePipe` are built in. The pipes module covers them in depth.

## The body and DTOs

Describe the expected body with a **DTO** (Data Transfer Object) class:

```ts
export class CreateCatDto {
  name: string;
  age: number;
  breed?: string;
}

@Post()
create(@Body() dto: CreateCatDto) {
  return this.catsService.create(dto);
}
```

Use a **class**, not an interface. A class still exists after compilation, so `ValidationPipe` can read the validation decorators you'll add to it and Swagger can document it. An interface disappears.

Without validation, `@Body()` is just whatever JSON the client sent: the type annotation is a promise nobody checks. Until you add `ValidationPipe`, treat the body as untrusted input.

## The request and response objects

`@Req()` gives the underlying Express (or Fastify) request. Use it for things without a decorator, like a user that an auth guard attached:

```ts
@Get("me")
me(@Req() req: Request & { user: User }) {
  return req.user;
}
```

Later you'll replace this with a custom `@CurrentUser()` decorator.

`@Res()` is different: **injecting it switches off Nest's response handling**. Nest stops sending your return value, and interceptors can't change the response. You must call `res.json()` or `res.send()` yourself, or the request hangs:

```ts
@Get("download")
download(@Res() res: Response) {
  res.status(200).type("text/csv").send("id,name\n1,Tom");
}
```

If you only need to set a header or a cookie, use **passthrough** mode: you touch the response, Nest still sends the return value.

```ts
@Get()
findAll(@Res({ passthrough: true }) res: Response) {
  const cats = this.catsService.findAll();
  res.header("X-Total-Count", String(cats.length));
  return cats;
}
```

Using the native objects ties your controller to Express, so prefer decorators when one exists.

## Putting it together

```ts
@Controller("cats")
export class CatsController {
  constructor(private readonly catsService: CatsService) {}

  @Get()
  findAll(@Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number) {
    return this.catsService.findAll({ page, size: 20 });
  }

  @Post()
  create(@Body() dto: CreateCatDto, @Headers("x-request-id") requestId?: string) {
    return this.catsService.create(dto, requestId);
  }
}
```

The handler signature documents the endpoint: where every input comes from and what type it has after the pipes.
