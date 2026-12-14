`providers: [CatsService]` — це скорочення. Повна форма — об'єкт із **токеном** (`provide`) і **рецептом**. Рецептів чотири.

## useValue: готове значення

```ts
{ provide: "APP_NAME", useValue: "notes-api" }
{ provide: CatsService, useValue: fakeCatsService }    // класичний тестовий дублер
```

Nest впроваджує значення як є. Підходить для констант, об'єктів конфігурації та моків.

## useClass: обрати реалізацію

```ts
{ provide: Mailer, useClass: process.env.NODE_ENV === "test" ? FakeMailer : SmtpMailer }
```

Токен лишається тим самим для всіх споживачів; модуль вирішує, який клас за ним стоїть. Nest створює його й, як завжди, впроваджує його залежності.

## useFactory: побудувати в коді

```ts
{
  provide: DB_CONNECTION,
  useFactory: async (config: ConfigService, logger: Logger) => {
    const connection = await createConnection(config.get("DATABASE_URL"));
    logger.log("Database connected");
    return connection;
  },
  inject: [ConfigService, Logger],          // аргументи фабрики, по порядку
}
```

`inject` перелічує токени; Nest розв'язує їх і передає у фабрику. Фабрика може бути `async`: Nest **дочекається її до запуску застосунку**, тож усе, що впроваджує `DB_CONNECTION`, отримає готове з'єднання, а не проміс. Елемент `inject` може бути необов'язковим: `{ token: CACHE, optional: true }`.

## useExisting: псевдонім

```ts
{ provide: "LegacyCatsService", useExisting: CatsService }
```

Два токени, **один** екземпляр. Зручно, коли старий код просить токен, який ви перейменували.

## Токени

Токен — це клас, рядок або символ:

```ts
export const CONFIG = Symbol("CONFIG");     // символи не можуть випадково збігтися
constructor(@Inject(CONFIG) private readonly config: AppConfig) {}
```

У рядкових токенах легко помилитися, і вони можуть збігатися між бібліотеками; віддавайте перевагу `Symbol()` чи класу й експортуйте токен з одного файлу. `@Inject()` потрібен для кожного токена, що не є класом, бо сама анотація типу (`AppConfig`, інтерфейс) стирається.

## Необов'язкові залежності

```ts
constructor(@Optional() @Inject(METRICS) private readonly metrics?: Metrics) {}
```

Без `@Optional()` відсутній провайдер зупиняє застосунок під час запуску. З ним Nest передає `undefined`.

## Області видимості впровадження

Кожен провайдер має **область видимості** (scope): скільки живе його екземпляр.

| Область | Екземпляр | Для чого |
| --- | --- | --- |
| `DEFAULT` | один на весь застосунок (синглтон) | майже для всього |
| `REQUEST` | новий на кожен вхідний запит | дані запиту: тенант, користувач, id запиту |
| `TRANSIENT` | новий для кожного класу, що його впроваджує | допоміжні класи зі станом, які не можна ділити |

```ts
@Injectable({ scope: Scope.REQUEST })
export class RequestContext {
  constructor(@Inject(REQUEST) private readonly request: Request) {}
  get tenantId() {
    return this.request.headers["x-tenant-id"];
  }
}
```

Два правила, які варто пам'ятати:

1. **Область «спливає» вгору.** Контролер, що впроваджує сервіс, який впроваджує провайдер з областю запиту, теж стає прив'язаним до запиту: усі вони створюються наново на кожен запит.
2. **Це коштує.** Створювати ланцюжок об'єктів на кожен запит повільніше, і це навантажує збирач сміття. Віддавайте перевагу синглтонам і передавайте дані запиту аргументами. Для контексту логування `AsyncLocalStorage` з Node (наприклад, через пакет `nestjs-cls`) дає дані запиту без області REQUEST.

## Асинхронна ініціалізація без фабрики

Якщо класу потрібне асинхронне налаштування, використайте хук життєвого циклу замість очікування в конструкторі (конструктори не можуть бути `async`):

```ts
@Injectable()
export class SearchIndex implements OnModuleInit {
  async onModuleInit() {
    await this.load();          // Nest дочекається цього, перш ніж застосунок почне слухати
  }
}
```

Усі хуки розглянуто в модулі про життєвий цикл.
