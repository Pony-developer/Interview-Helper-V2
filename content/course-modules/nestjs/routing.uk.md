**Контролер** — це клас, методи якого обробляють HTTP-запити. Декоратори на ньому будують таблицю маршрутів, яку Nest друкує під час запуску.

```ts
@Controller("cats")              // префікс: кожен маршрут цього класу починається з /cats
export class CatsController {
  @Get()                         // GET    /cats
  findAll() {}

  @Get(":id")                    // GET    /cats/7
  findOne() {}

  @Post()                        // POST   /cats
  create() {}

  @Put(":id")                    // PUT    /cats/7   замінити
  replace() {}

  @Patch(":id")                  // PATCH  /cats/7   змінити окремі поля
  update() {}

  @Delete(":id")                 // DELETE /cats/7
  remove() {}
}
```

Є також `@Options()`, `@Head()` і `@All()` (будь-який метод). Ім'я методу для Nest не важить, важить декоратор.

## Шляхи

Повний шлях — це `глобальний префікс + префікс контролера + шлях методу` з нормалізованими скісними рисками: `app.setGlobalPrefix("api")` плюс `@Controller("cats")` плюс `@Get(":id")` дають `/api/cats/:id`.

- `:name` — **параметр маршруту**: `/cats/:id` збігається з `/cats/7` і `/cats/abc`;
- параметр може бути необов'язковим: `:id?`;
- шаблони: `@Get("files/*")` збігається з будь-яким шляхом під `/files/`;
- декоратор приймає масив: `@Get(["", "all"])`.

Зіставлення не враховує регістр і кінцеву скісну риску, як в Express.

## Порядок має значення

Маршрути перевіряються **в порядку оголошення**, і перемагає перший, що збігся:

```ts
@Get(":id")
findOne(@Param("id") id: string) {}   // перехоплює GET /cats/stats з id = "stats"

@Get("stats")
stats() {}                            // ніколи не виконається
```

Оголошуйте статичні шляхи (`stats`, `latest`, `me`) **перед** параметризованими (`:id`). Це одна з найпоширеніших помилок на code review і співбесідах з Nest.

## Коди статусу

Статус за замовчуванням — **200**, крім **201** для `@Post()`. Змінюйте його через `@HttpCode()`:

```ts
@Delete(":id")
@HttpCode(204)                        // або HttpStatus.NO_CONTENT
remove(@Param("id") id: string) {
  this.catsService.remove(id);        // нічого не повертаємо: тіло порожнє
}
```

`HttpStatus` — це enum усіх кодів із зрозумілими назвами: `HttpStatus.CREATED`, `HttpStatus.NOT_FOUND`, `HttpStatus.UNPROCESSABLE_ENTITY`.

Помилки — це не коди статусу, які ви повертаєте: ви **кидаєте** виняток, а Nest перетворює його на відповідь:

```ts
const cat = this.cats.find((c) => c.id === id);
if (!cat) throw new NotFoundException(`Cat ${id} not found`);
// 404 { "message": "Cat 7 not found", "error": "Not Found", "statusCode": 404 }
```

## Заголовки та перенаправлення

```ts
@Get("report")
@Header("Cache-Control", "no-store")             // фіксований заголовок відповіді
report() {}

@Get("docs")
@Redirect("https://docs.nestjs.com", 301)
docs(@Query("version") version?: string) {
  if (version === "5") return { url: "https://docs.nestjs.com/v5/" }; // перевизначає URL
}
```

Для заголовка, значення якого обчислюється під час виконання, використовуйте об'єкт відповіді в режимі passthrough (наступна лекція).

## Асинхронні обробники

Обробник може повернути значення, `Promise` або `Observable` з RxJS. Nest дочекається результату:

```ts
@Get()
async findAll(): Promise<Cat[]> {
  return this.catsService.findAll();   // сервіс робить запит до бази
}
```

Ніколи не блокуйте цикл подій в обробнику: повільний синхронний цикл заморожує всі інші запити процесу.

## Піддомени й версії

Дві можливості, які трапляються у великих API: `@Controller({ host: ":account.example.com" })` маршрутизує за іменем хоста, а **версіонування** (`app.enableVersioning({ type: VersioningType.URI })` з `@Version("2")`) обслуговує `/v1/cats` і `/v2/cats` різними обробниками.

## Завдання контролера

Контролер перекладає HTTP на виклики методів і назад. У ньому не повинно бути SQL, бізнес-правил чи викликів API інших сервісів: їм місце в провайдерах, з якими ви познайомитеся в модулі про провайдери. Хороший метод контролера має кілька рядків.
