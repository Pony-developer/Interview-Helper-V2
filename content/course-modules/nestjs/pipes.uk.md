**Пайп** стоїть між запитом і вашим обробником. Він отримує по одному аргументу й або **перетворює** його (рядок `"7"` на число `7`), або **відхиляє**, кидаючи виняток, зазвичай `BadRequestException`. Якщо пайп кинув виняток, обробник не виконується.

```ts
@Get(":id")
findOne(@Param("id", ParseIntPipe) id: number) {
  // тут id — справжнє число; "/cats/abc" ніколи не дійде до цього рядка
}
```

```text
GET /cats/abc  →  400 { "message": "Validation failed (numeric string is expected)", "error": "Bad Request", "statusCode": 400 }
```

## Вбудовані пайпи

| Пайп | Що робить |
| --- | --- |
| `ParseIntPipe`, `ParseFloatPipe` | `"42"` → `42`, інакше 400 |
| `ParseBoolPipe` | `"true"`/`"false"` → boolean |
| `ParseUUIDPipe` | приймає лише UUID |
| `ParseEnumPipe(Status)` | приймає лише значення enum |
| `ParseArrayPipe({ items: Number, separator: "," })` | `"1,2,3"` → `[1, 2, 3]` |
| `DefaultValuePipe(1)` | замінює `undefined`/`null` (і `NaN`) значенням за замовчуванням |
| `ValidationPipe` | перевіряє весь DTO за допомогою class-validator (наступна лекція) |

Пайпи одного параметра виконуються зліва направо, тож значення за замовчуванням ставте першим:

```ts
@Get()
findAll(
  @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
  @Query("active", new DefaultValuePipe(false), ParseBoolPipe) active: boolean,
) {}
```

Передайте клас (`ParseIntPipe`), і Nest створить його один раз, з DI; передайте екземпляр (`new ParseIntPipe({ errorHttpStatusCode: 422 })`), щоб його налаштувати.

## Рівні прив'язки

```ts
@Param("id", ParseIntPipe)             // один параметр
@UsePipes(new ValidationPipe())        // усі параметри методу або всіх методів контролера
app.useGlobalPipes(new ValidationPipe());   // кожен маршрут застосунку
```

Для конкретного аргументу Nest виконує спершу **глобальні** пайпи, потім пайпи контролера, методу, а наостанок — власні пайпи параметра. Глобальні пайпи, зареєстровані через `app.useGlobalPipes()`, живуть поза будь-яким модулем, тож не можуть впроваджувати провайдери. Щоб дати глобальному пайпу залежності, зареєструйте його як провайдер:

```ts
providers: [{ provide: APP_PIPE, useClass: ValidationPipe }]
```

Пайпи працюють з `@Body()`, `@Query()`, `@Param()` і власними декораторами параметрів, але не з `@Req()`, `@Res()` чи `@Headers()`.

## Власний пайп

Пайп — це клас із методом `transform(value, metadata)`:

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

`metadata` каже пайпу, звідки значення:

- `type`: `"body"`, `"query"`, `"param"` або `"custom"`;
- `data`: ім'я, передане в декоратор (`"id"` у `@Param("id")`), або `undefined` для всього об'єкта;
- `metatype`: тип параметра TypeScript як значення під час виконання (`Number`, `String`, `CreateCatDto`), прочитаний з метаданих декоратора. Саме так `ValidationPipe` знає, з яким класом DTO звіряти дані.

Пайп може бути `async`, наприклад, щоб перевірити, що id існує в базі. Користуйтеся цим обережно: часто зрозуміліше завантажити сутність у сервісі, ніж мати пайп, що звертається до бази.

## Пастка з transform і значеннями за замовчуванням

З глобальним `new ValidationPipe({ transform: true })` параметр query з типом `number` **спершу** перетворює глобальний пайп: `"abc"` стає `NaN`. `DefaultValuePipe` після нього вважає `NaN` «відсутнім» і тихо підставляє значення за замовчуванням, тож `?limit=abc` повертає першу сторінку замість 400. Якщо некоректний ввід має давати помилку, перевіряйте query через DTO (`@Query() query: ListQueryDto` з `@IsInt()`) або не ставте значення за замовчуванням на цей параметр.

## Пайпи та інші інструменти

Пайпи бачать лише **один аргумент**. Щоб перевірити щось про запит загалом (хто викликає, чи має право), використовуйте гард; щоб змінити відповідь — інтерсептор.
