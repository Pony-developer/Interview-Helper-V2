Конфігурація (URL баз даних, ключі API, прапорці функцій, порти) не повинна жити в коді. Правило **дванадцяти факторів**: тримайте її в оточенні, щоб та сама збірка працювала в розробці, на staging і в продакшні з різними налаштуваннями.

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

`forRoot()` читає файл `.env` (через dotenv), об'єднує його з `process.env` (справжні змінні оточення мають пріоритет) і надає `ConfigService`:

```ts
@Injectable()
export class MailService {
  constructor(private readonly config: ConfigService) {}

  send() {
    const host = this.config.get<string>("SMTP_HOST", "localhost");  // зі значенням за замовчуванням
    const key = this.config.getOrThrow<string>("SENDGRID_API_KEY");  // кидає виняток, якщо значення немає
  }
}
```

Ніколи не комітьте `.env` зі справжніми секретами. Комітьте `.env.example` з назвами змінних і вигаданими значеннями, а справжні секрети тримайте у сховищі секретів платформи розгортання (Kubernetes Secrets, AWS Secrets Manager, Vault).

## Перевіряйте під час запуску

Змінні оточення — це **рядки** (`"false"` — truthy!), і їх може не бути. Перевірте й перетворіть їх один раз під час запуску, щоб неправильно налаштоване розгортання впало одразу й зі зрозумілим повідомленням:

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

Популярні альтернативи — Joi (`validationSchema`) і zod.

## Простори імен і типізована конфігурація

Групуйте пов'язані налаштування й впроваджуйте їх як типізовані об'єкти:

```ts
export const databaseConfig = registerAs("database", () => ({
  url: process.env.DATABASE_URL,
  poolSize: parseInt(process.env.DB_POOL_SIZE ?? "10", 10),
}));

ConfigModule.forRoot({ load: [databaseConfig] });

@Injectable()
export class DatabaseService {
  constructor(@Inject(databaseConfig.KEY) private readonly db: ConfigType<typeof databaseConfig>) {}
  // this.db.poolSize — число, з автодоповненням
}
```

`config.get("database.poolSize")` читає те саме значення через `ConfigService` за шляхом із крапками. `ConfigModule.forFeature(databaseConfig)` реєструє простір імен лише в модулі, якому він потрібен.

## Конфігурація в налаштуванні інших модулів

Асинхронна реєстрація бібліотек читає `ConfigService` через DI:

```ts
JwtModule.registerAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    secret: config.getOrThrow("JWT_SECRET"),
    signOptions: { expiresIn: config.get("JWT_TTL", "15m") },
  }),
});
```

У `main.ts`, після створення застосунку: `const port = app.get(ConfigService).get("PORT", 3000);`.

## У тестах

Завантажуйте тестову конфігурацію замість справжнього `.env`: `ConfigModule.forRoot({ ignoreEnvFile: true, load: [() => ({ JWT_SECRET: "test" })] })` або підмініть `ConfigService` через `overrideProvider()`. Тести не повинні залежати від локального оточення розробника.

У пісочниці цього курсу немає ні файлу `.env`, ні `process.env`, тож практики завантажують конфігурацію фабриками `load`, а це ще й найчистіший спосіб писати тести.
