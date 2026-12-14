**Статичний модуль** завжди надає те саме. **Динамічний модуль** налаштовує код, який його імпортує:

```ts
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({ type: "postgres", url: process.env.DATABASE_URL }),
    TypeOrmModule.forFeature([User, Order]),
    JwtModule.register({ secret: "…", signOptions: { expiresIn: "15m" } }),
  ],
})
export class AppModule {}
```

`forRoot()` та подібні — звичайні статичні методи, що повертають об'єкт `DynamicModule`: ті самі поля, що й у `@Module()`, плюс сам клас `module`.

## Пишемо власний

```ts
export const MAILER_OPTIONS = Symbol("MAILER_OPTIONS");
export type MailerOptions = { from: string; transport: "smtp" | "console" };

@Module({})
export class MailerModule {
  static forRoot(options: MailerOptions): DynamicModule {
    return {
      module: MailerModule,
      global: true,                                     // необов'язково
      providers: [{ provide: MAILER_OPTIONS, useValue: options }, MailerService],
      exports: [MailerService],
    };
  }
}

@Injectable()
export class MailerService {
  constructor(@Inject(MAILER_OPTIONS) private readonly options: MailerOptions) {}
}
```

Параметри мандрують через DI, як будь-який інший провайдер. Поля з `@Module()` на класі та з поверненого об'єкта об'єднуються, тож статичні частини (скажімо, контролер) можуть лишатися в декораторі.

## Домовленості щодо назв

| Метод | Значення | Приклад |
| --- | --- | --- |
| `forRoot()` | налаштувати один раз для всього застосунку | `TypeOrmModule.forRoot(dbOptions)` |
| `forFeature()` | додати частини для модуля-імпортера, використовуючи кореневу конфігурацію | `TypeOrmModule.forFeature([User])` дає цьому модулю `Repository<User>` |
| `register()` | налаштувати лише для цього імпортера; кожен виклик незалежний | `HttpModule.register({ timeout: 5000 })` |

## Асинхронні параметри

Параметри часто залежать від конфігурації, яка сама є провайдером. Жорстко прописаний `process.env` у момент імпорту нічого не перевіряє й ламає тести. Варіант `…Async` приймає фабрику, яку Nest розв'язує через DI:

```ts
TypeOrmModule.forRootAsync({
  imports: [ConfigModule],
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    type: "postgres",
    url: config.getOrThrow("DATABASE_URL"),
    autoLoadEntities: true,
  }),
});
```

Щоб реалізувати це самому, провайдер параметрів перетворюють на фабрику:

```ts
static forRootAsync(options: { imports?: any[]; inject?: any[]; useFactory: (...args: any[]) => MailerOptions | Promise<MailerOptions> }): DynamicModule {
  return {
    module: MailerModule,
    imports: options.imports ?? [],
    providers: [
      { provide: MAILER_OPTIONS, useFactory: options.useFactory, inject: options.inject ?? [] },
      MailerService,
    ],
    exports: [MailerService],
  };
}
```

Для модулів рівня бібліотеки `ConfigurableModuleBuilder` з `@nestjs/common` згенерує `register`, `registerAsync` і токен параметрів за вас:

```ts
export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<MailerOptions>().setClassMethodName("forRoot").build();

@Module({ providers: [MailerService], exports: [MailerService] })
export class MailerModule extends ConfigurableModuleClass {}
```

## Коли потрібен динамічний модуль

- модуль для повторного використання (внутрішня бібліотека), який команди налаштовують по-різному;
- інфраструктура з налаштуваннями: база даних, кеш, черга, HTTP-клієнт, прапорці функцій;
- варіанти для окремих модулів, як-от `forFeature()`, що реєструє лише сутності, потрібні функціональності.

Для функціонального модуля вашого власного застосунку зазвичай досить звичайного статичного модуля.
