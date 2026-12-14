Configuration (database URLs, API keys, feature flags, ports) must not live in the code. The **twelve-factor** rule: keep it in the environment, so the same build runs in development, staging and production with different settings.

## @nestjs/config

```bash
npm i @nestjs/config
```

```ts
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
})
export class AppModule {}
```

`forRoot()` reads a `.env` file (with dotenv), merges it with `process.env` (real environment variables win) and provides `ConfigService`:

```ts
@Injectable()
export class MailService {
  constructor(private readonly config: ConfigService) {}

  send() {
    const host = this.config.get<string>("SMTP_HOST", "localhost");  // with a default
    const key = this.config.getOrThrow<string>("SENDGRID_API_KEY");  // throws if missing
  }
}
```

Never commit `.env` with real secrets. Commit a `.env.example` with the variable names and fake values, and keep real secrets in the deployment platform's secret store (Kubernetes Secrets, AWS Secrets Manager, Vault).

## Validate at startup

Environment variables are **strings** (`"false"` is truthy!) and may be missing. Validate and convert them once, when the app starts, so a misconfigured deployment fails immediately with a clear message:

```ts
class EnvironmentVariables {
  @IsEnum(["development", "production", "test"]) NODE_ENV: string;
  @IsInt() @Min(1) PORT: number;
  @IsUrl({ require_tld: false }) DATABASE_URL: string;
}

ConfigModule.forRoot({
  isGlobal: true,
  validate: (config) => {
    const validated = plainToInstance(EnvironmentVariables, config, { enableImplicitConversion: true });
    const errors = validateSync(validated, { skipMissingProperties: false });
    if (errors.length) throw new Error(errors.toString());
    return validated;
  },
});
```

Joi (`validationSchema`) and zod are popular alternatives.

## Namespaces and typed configuration

Group related settings and inject them as typed objects:

```ts
export const databaseConfig = registerAs("database", () => ({
  url: process.env.DATABASE_URL,
  poolSize: parseInt(process.env.DB_POOL_SIZE ?? "10", 10),
}));

ConfigModule.forRoot({ load: [databaseConfig] });

@Injectable()
export class DatabaseService {
  constructor(@Inject(databaseConfig.KEY) private readonly db: ConfigType<typeof databaseConfig>) {}
  // this.db.poolSize is a number, with autocompletion
}
```

`config.get("database.poolSize")` reads the same value through `ConfigService` with a dot path. `ConfigModule.forFeature(databaseConfig)` registers a namespace only in the module that needs it.

## Using configuration in other modules' setup

Libraries' async registration reads from `ConfigService` through DI:

```ts
JwtModule.registerAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    secret: config.getOrThrow("JWT_SECRET"),
    signOptions: { expiresIn: config.get("JWT_TTL", "15m") },
  }),
});
```

In `main.ts`, after the app is created: `const port = app.get(ConfigService).get("PORT", 3000);`.

## In tests

Load a test configuration instead of the real `.env`: `ConfigModule.forRoot({ ignoreEnvFile: true, load: [() => ({ JWT_SECRET: "test" })] })`, or override `ConfigService` with `overrideProvider()`. Tests shouldn't depend on the developer's local environment.

The sandbox of this course has no `.env` file or `process.env`, so practices load configuration with `load` factories, which is also the cleanest way to write tests.
