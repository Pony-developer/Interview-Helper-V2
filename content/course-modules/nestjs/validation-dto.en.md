`ValidationPipe` checks a request body (or query) against the rules declared on a DTO class. The rules come from **class-validator**, the conversion from plain JSON to a class instance from **class-transformer**:

```bash
npm i class-validator class-transformer
```

```ts
import { IsEmail, IsInt, IsOptional, IsString, Max, Min, MinLength } from "class-validator";

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsOptional()
  @IsInt()
  @Min(18)
  @Max(120)
  age?: number;
}
```

```ts
// main.ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
```

An invalid body is rejected before the handler runs, with every problem listed:

```json
{
  "message": ["email must be an email", "password must be longer than or equal to 8 characters"],
  "error": "Bad Request",
  "statusCode": 400
}
```

## How it works

1. The parameter's metatype (`CreateUserDto`) comes from the decorator metadata. If it's a primitive (`String`, `Number`, `Object`) or missing, there is nothing to validate and the value passes **unchecked**. That is why DTOs must be classes, not interfaces.
2. `plainToInstance(CreateUserDto, body)` creates an instance and copies the fields.
3. `validate(instance)` runs every rule on every property; all failures are collected, not only the first.
4. If there are errors, the pipe throws a `BadRequestException` with the messages.

## The options that matter

| Option | Effect |
| --- | --- |
| `whitelist: true` | strips properties that have **no** validation decorator: a client can't sneak in `isAdmin: true` |
| `forbidNonWhitelisted: true` | instead of stripping, rejects them: `property isAdmin should not exist` |
| `transform: true` | the handler gets a real `CreateUserDto` instance, and primitive params (`@Param("id") id: number`) are converted |
| `transformOptions: { enableImplicitConversion: true }` | converts query strings to the declared property types (`"5"` → `5`) |
| `stopAtFirstError: true` | one message per property |
| `errorHttpStatusCode: 422` | another status for validation errors |
| `exceptionFactory: (errors) => …` | build your own error response |
| `disableErrorMessages: true` | hide details (some teams do this in production) |

`whitelist` is a **security** setting: without it, the extra fields reach your service, and an ORM's `save({ ...body })` may write them to the database (mass assignment).

## The rules you'll use most

| Decorator | Checks |
| --- | --- |
| `@IsString()`, `@IsInt()`, `@IsNumber()`, `@IsBoolean()` | the type |
| `@IsNotEmpty()`, `@IsDefined()` | presence |
| `@IsOptional()` | skip every other rule when the value is `null` or `undefined` |
| `@Min()`, `@Max()`, `@IsPositive()` | numbers |
| `@MinLength()`, `@MaxLength()`, `@Length()`, `@Matches(/regex/)` | strings |
| `@IsEmail()`, `@IsUrl()`, `@IsUUID()`, `@IsDateString()` | formats |
| `@IsIn([...])`, `@IsEnum(Role)` | allowed values |
| `@IsArray()`, `@ArrayNotEmpty()`, `@ArrayMaxSize()`, `@IsString({ each: true })` | arrays and their items |

Every decorator accepts a custom message: `@MinLength(8, { message: "password is too short" })`.

## Nested objects

Validation doesn't descend into nested objects by itself. Mark the property and tell class-transformer which class to build:

```ts
export class OrderDto {
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  @ArrayNotEmpty()
  items: OrderItemDto[];
}
```

Errors of nested properties come with their path: `items.0.quantity must not be less than 1`.

## Mapped types: DTOs from DTOs

An update DTO is usually "the create DTO, but every field optional". Don't copy it; derive it:

```ts
import { OmitType, PartialType, PickType } from "@nestjs/mapped-types";  // or from @nestjs/swagger

export class UpdateUserDto extends PartialType(OmitType(CreateUserDto, ["password"] as const)) {}
export class LoginDto extends PickType(CreateUserDto, ["email", "password"] as const) {}
```

The derived classes keep the validation rules (made optional by `PartialType`). If you use Swagger, import them from `@nestjs/swagger` so the documentation is derived too.

## Validating queries and params

The same pipe works for `@Query()`:

```ts
export class ListUsersQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @IsIn(["name", "createdAt"]) sort = "createdAt";
}

@Get()
findAll(@Query() query: ListUsersQuery) {}
```

Query values are strings, so convert them with `@Type(() => Number)` or `enableImplicitConversion`.

## Custom rules

For rules that don't exist, write a decorator with `registerDecorator` or a class implementing `ValidatorConstraintInterface`. Keep **business** checks ("this email is already taken") in the service: they need the database, and a 409 Conflict tells the client more than a 400.
