A **pipe** sits between the request and your handler. It receives one argument at a time and either **transforms** it (the string `"7"` into the number `7`) or **rejects** it by throwing, usually a `BadRequestException`. If a pipe throws, the handler never runs.

```ts
@Get(":id")
findOne(@Param("id", ParseIntPipe) id: number) {
  // id is a real number here; "/cats/abc" never reaches this line
}
```

```text
GET /cats/abc  →  400 { "message": "Validation failed (numeric string is expected)", "error": "Bad Request", "statusCode": 400 }
```

## Built-in pipes

| Pipe | Does |
| --- | --- |
| `ParseIntPipe`, `ParseFloatPipe` | `"42"` → `42`, otherwise 400 |
| `ParseBoolPipe` | `"true"`/`"false"` → boolean |
| `ParseUUIDPipe` | accepts only a UUID |
| `ParseEnumPipe(Status)` | accepts only a value of the enum |
| `ParseArrayPipe({ items: Number, separator: "," })` | `"1,2,3"` → `[1, 2, 3]` |
| `DefaultValuePipe(1)` | replaces `undefined`/`null` (and `NaN`) with a default |
| `ValidationPipe` | validates a whole DTO with class-validator (next lecture) |

Pipes on one parameter run left to right, so put the default first:

```ts
@Get()
findAll(
  @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
  @Query("active", new DefaultValuePipe(false), ParseBoolPipe) active: boolean,
) {}
```

Pass a class (`ParseIntPipe`) and Nest creates it, with DI, once; pass an instance (`new ParseIntPipe({ errorHttpStatusCode: 422 })`) to configure it.

## Binding levels

```ts
@Param("id", ParseIntPipe)             // one parameter
@UsePipes(new ValidationPipe())        // every parameter of a method, or of every method of a controller
app.useGlobalPipes(new ValidationPipe());   // every route of the application
```

For a given argument, Nest runs **global** pipes first, then the controller's, then the method's, then the parameter's own. Global pipes registered with `app.useGlobalPipes()` live outside any module, so they can't inject providers. To give a global pipe dependencies, register it as a provider instead:

```ts
providers: [{ provide: APP_PIPE, useClass: ValidationPipe }]
```

Pipes run on `@Body()`, `@Query()`, `@Param()` and custom parameter decorators, not on `@Req()`, `@Res()` or `@Headers()`.

## Writing your own

A pipe is a class with a `transform(value, metadata)` method:

```ts
@Injectable()
export class ParseSlugPipe implements PipeTransform<string, string> {
  transform(value: string, metadata: ArgumentMetadata): string {
    const slug = value.trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(slug)) {
      throw new BadRequestException(`${metadata.data} must be a slug`);
    }
    return slug;
  }
}
```

`metadata` tells the pipe where the value comes from:

- `type`: `"body"`, `"query"`, `"param"` or `"custom"`;
- `data`: the name passed to the decorator (`"id"` in `@Param("id")`), or `undefined` for the whole object;
- `metatype`: the TypeScript type of the parameter as a run-time value (`Number`, `String`, `CreateCatDto`), read from the decorator metadata. This is how `ValidationPipe` knows which DTO class to validate against.

A pipe may be `async`, for example to check that an id exists in the database. Keep that sparingly: loading the entity again in the service is often clearer than a pipe that hits the database.

## A gotcha with transform and defaults

With a global `new ValidationPipe({ transform: true })`, a query parameter typed `number` is converted by the global pipe **first**: `"abc"` becomes `NaN`. A `DefaultValuePipe` after it treats `NaN` as "missing" and silently substitutes the default, so `?limit=abc` returns the first page instead of a 400. If invalid input must fail, validate the query through a DTO (`@Query() query: ListQueryDto` with `@IsInt()`) or skip the default on that parameter.

## Pipes versus other tools

Pipes only see **one argument**. To check something about the request as a whole (who is calling, whether they may) use a guard; to change the response, an interceptor.
