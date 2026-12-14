`ValidationPipe` перевіряє тіло запиту (або query) за правилами, оголошеними на класі DTO. Правила надає **class-validator**, а перетворення звичайного JSON на екземпляр класу — **class-transformer**:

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

Некоректне тіло відхиляється ще до обробника, з переліком усіх проблем:

```json
{
  "message": ["email must be an email", "password must be longer than or equal to 8 characters"],
  "error": "Bad Request",
  "statusCode": 400
}
```

## Як це працює

1. Метатип параметра (`CreateUserDto`) береться з метаданих декоратора. Якщо це примітив (`String`, `Number`, `Object`) або його немає, перевіряти нічого, і значення проходить **без перевірки**. Ось чому DTO мають бути класами, а не інтерфейсами.
2. `plainToInstance(CreateUserDto, body)` створює екземпляр і копіює поля.
3. `validate(instance)` виконує кожне правило для кожної властивості; збираються всі помилки, а не лише перша.
4. Якщо помилки є, пайп кидає `BadRequestException` з повідомленнями.

## Важливі параметри

| Параметр | Ефект |
| --- | --- |
| `whitelist: true` | вирізає властивості, що **не мають** жодного декоратора валідації: клієнт не протягне `isAdmin: true` |
| `forbidNonWhitelisted: true` | замість вирізання відхиляє їх: `property isAdmin should not exist` |
| `transform: true` | обробник отримує справжній екземпляр `CreateUserDto`, а примітивні параметри (`@Param("id") id: number`) перетворюються |
| `transformOptions: { enableImplicitConversion: true }` | перетворює рядки query на оголошені типи властивостей (`"5"` → `5`) |
| `stopAtFirstError: true` | одне повідомлення на властивість |
| `errorHttpStatusCode: 422` | інший статус для помилок валідації |
| `exceptionFactory: (errors) => …` | власна відповідь із помилкою |
| `disableErrorMessages: true` | приховати подробиці (деякі команди роблять так у продакшні) |

`whitelist` — це налаштування **безпеки**: без нього зайві поля дістаються вашого сервісу, а `save({ ...body })` в ORM може записати їх у базу (mass assignment).

## Найуживаніші правила

| Декоратор | Перевіряє |
| --- | --- |
| `@IsString()`, `@IsInt()`, `@IsNumber()`, `@IsBoolean()` | тип |
| `@IsNotEmpty()`, `@IsDefined()` | наявність |
| `@IsOptional()` | пропустити всі інші правила, коли значення `null` чи `undefined` |
| `@Min()`, `@Max()`, `@IsPositive()` | числа |
| `@MinLength()`, `@MaxLength()`, `@Length()`, `@Matches(/regex/)` | рядки |
| `@IsEmail()`, `@IsUrl()`, `@IsUUID()`, `@IsDateString()` | формати |
| `@IsIn([...])`, `@IsEnum(Role)` | допустимі значення |
| `@IsArray()`, `@ArrayNotEmpty()`, `@ArrayMaxSize()`, `@IsString({ each: true })` | масиви та їхні елементи |

Кожен декоратор приймає власне повідомлення: `@MinLength(8, { message: "password is too short" })`.

## Вкладені об'єкти

Сама валідація не заходить у вкладені об'єкти. Позначте властивість і скажіть class-transformer, який клас створити:

```ts
export class OrderDto {
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  @ArrayNotEmpty()
  items: OrderItemDto[];
}
```

Помилки вкладених властивостей приходять зі шляхом: `items.0.quantity must not be less than 1`.

## Відображені типи: DTO з DTO

DTO для оновлення зазвичай — це «DTO для створення, але з необов'язковими полями». Не копіюйте його, а виводьте:

```ts
import { OmitType, PartialType, PickType } from "@nestjs/mapped-types";  // або з @nestjs/swagger

export class UpdateUserDto extends PartialType(OmitType(CreateUserDto, ["password"] as const)) {}
export class LoginDto extends PickType(CreateUserDto, ["email", "password"] as const) {}
```

Похідні класи зберігають правила валідації (`PartialType` робить їх необов'язковими). Якщо ви користуєтеся Swagger, імпортуйте їх з `@nestjs/swagger`, щоб документація теж виводилася автоматично.

## Валідація query та параметрів

Той самий пайп працює й для `@Query()`:

```ts
export class ListUsersQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @IsIn(["name", "createdAt"]) sort = "createdAt";
}

@Get()
findAll(@Query() query: ListUsersQuery) {}
```

Значення query — рядки, тож перетворюйте їх через `@Type(() => Number)` або `enableImplicitConversion`.

## Власні правила

Для правил, яких немає, напишіть декоратор через `registerDecorator` або клас, що реалізує `ValidatorConstraintInterface`. **Бізнесові** перевірки («цей email уже зайнято») тримайте в сервісі: їм потрібна база даних, а 409 Conflict каже клієнтові більше, ніж 400.
