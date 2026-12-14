A **static module** always provides the same thing. A **dynamic module** is configured by the code that imports it:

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

`forRoot()` and friends are ordinary static methods that return a `DynamicModule` object: the same fields as `@Module()` plus the `module` class itself.

## Writing one

```ts
export const MAILER_OPTIONS = Symbol("MAILER_OPTIONS");
export type MailerOptions = { from: string; transport: "smtp" | "console" };

@Module({})
export class MailerModule {
  static forRoot(options: MailerOptions): DynamicModule {
    return {
      module: MailerModule,
      global: true,                                     // optional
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

The options travel through DI like any other provider. Fields from `@Module()` on the class and from the returned object are merged, so static parts (a controller, say) can stay in the decorator.

## Naming conventions

| Method | Meaning | Example |
| --- | --- | --- |
| `forRoot()` | configure once, for the whole app | `TypeOrmModule.forRoot(dbOptions)` |
| `forFeature()` | add pieces for the importing module, using the root configuration | `TypeOrmModule.forFeature([User])` gives this module `Repository<User>` |
| `register()` | configure for this importer only; each call is independent | `HttpModule.register({ timeout: 5000 })` |

## Async options

The options often depend on configuration that is itself a provider. Hard-coding `process.env` at import time doesn't validate anything and breaks tests. The `…Async` variant takes a factory that Nest resolves through DI:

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

Implementing it yourself means turning the options provider into a factory:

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

For library-grade modules, `ConfigurableModuleBuilder` from `@nestjs/common` generates `register`, `registerAsync` and the options token for you:

```ts
export const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN } =
  new ConfigurableModuleBuilder<MailerOptions>().setClassMethodName("forRoot").build();

@Module({ providers: [MailerService], exports: [MailerService] })
export class MailerModule extends ConfigurableModuleClass {}
```

## When to reach for a dynamic module

- a reusable module (an internal library) that teams configure differently;
- infrastructure with settings: database, cache, queue, HTTP client, feature flags;
- per-module variants, like `forFeature()` registering only the entities a feature uses.

For a feature module of your own application, a plain static module is usually enough.
