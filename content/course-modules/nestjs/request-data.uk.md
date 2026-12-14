Обробники не читають `req` вручну. **Декоратори параметрів** кажуть Nest, що передати в кожен аргумент.

| Декоратор | Що дає | Відповідник в Express |
| --- | --- | --- |
| `@Param("id")` / `@Param()` | один параметр маршруту / усі | `req.params.id` / `req.params` |
| `@Query("page")` / `@Query()` | один параметр query / усі | `req.query.page` |
| `@Body("name")` / `@Body()` | одне поле / усе розібране тіло | `req.body` |
| `@Headers("authorization")` | заголовок (ім'я малими літерами) | `req.headers.authorization` |
| `@Ip()` | адреса клієнта | `req.ip` |
| `@Req()` | увесь об'єкт запиту | `req` |
| `@Res()` | об'єкт відповіді | `res` |

```ts
@Get(":id")
findOne(@Param("id") id: string, @Query("expand") expand?: string) {
  return this.catsService.findOne(Number(id), expand === "owner");
}
```

## Усе приходить рядками

Параметри маршруту й query — **завжди рядки** (або масиви рядків: `?tag=a&tag=b` дає `["a", "b"]`). Запис `id: number` нічого не перетворює: типи TypeScript стираються під час виконання. Перетворюйте за допомогою **пайпа**:

```ts
@Get(":id")
findOne(@Param("id", ParseIntPipe) id: number) {}   // "7" → 7, "abc" → 400 Bad Request
```

`ParseIntPipe`, `ParseBoolPipe`, `ParseUUIDPipe`, `ParseEnumPipe`, `ParseArrayPipe` і `DefaultValuePipe` вбудовані. Детально їх розібрано в модулі про пайпи.

## Тіло запиту та DTO

Описуйте очікуване тіло **класом** DTO (Data Transfer Object):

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

Використовуйте **клас**, а не інтерфейс. Клас існує й після компіляції, тож `ValidationPipe` може прочитати декоратори валідації, які ви на нього додасте, а Swagger — задокументувати його. Інтерфейс зникає.

Без валідації `@Body()` — це просто будь-який JSON, який надіслав клієнт: анотація типу — обіцянка, яку ніхто не перевіряє. Доки ви не додали `ValidationPipe`, вважайте тіло неперевіреним вводом.

## Об'єкти запиту й відповіді

`@Req()` дає базовий запит Express (або Fastify). Він знадобиться для того, що не має декоратора, наприклад користувача, якого додав гард автентифікації:

```ts
@Get("me")
me(@Req() req: Request & { user: User }) {
  return req.user;
}
```

Згодом ви заміните це власним декоратором `@CurrentUser()`.

З `@Res()` інакше: **його впровадження вимикає обробку відповіді в Nest**. Nest перестає надсилати повернене значення, а інтерсептори не можуть змінити відповідь. Ви мусите самі викликати `res.json()` чи `res.send()`, інакше запит зависне:

```ts
@Get("download")
download(@Res() res: Response) {
  res.status(200).type("text/csv").send("id,name\n1,Tom");
}
```

Якщо треба лише задати заголовок чи cookie, використовуйте режим **passthrough**: ви змінюєте відповідь, а Nest усе одно надсилає повернене значення.

```ts
@Get()
findAll(@Res({ passthrough: true }) res: Response) {
  const cats = this.catsService.findAll();
  res.header("X-Total-Count", String(cats.length));
  return cats;
}
```

Нативні об'єкти прив'язують контролер до Express, тож віддавайте перевагу декораторам, коли вони є.

## Усе разом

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

Сигнатура обробника документує ендпоінт: звідки береться кожне значення і якого воно типу після пайпів.
