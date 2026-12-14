Застосунок на Nest — це **дерево модулів**, що починається з кореневого модуля. Кожен модуль — це коробка довкола однієї функціональності: її контролери, провайдери та перелік того, чим можуть користуватися інші модулі.

```ts
@Module({
  imports: [UsersModule],          // модулі, експортовані провайдери яких потрібні цьому модулю
  controllers: [OrdersController], // маршрути цієї функціональності
  providers: [OrdersService],      // провайдери, створені в цьому модулі
  exports: [OrdersService],        // що можуть впроваджувати модулі, які імпортують цей
})
export class OrdersModule {}
```

Типова структура йде за функціональністю, а не за шарами:

```text
src/
  app.module.ts
  users/      users.module.ts  users.controller.ts  users.service.ts  dto/  entities/
  orders/     orders.module.ts orders.controller.ts orders.service.ts dto/
  common/     гарди, фільтри, інтерсептори, декоратори, спільні для всіх
```

## Інкапсуляція: провайдери за замовчуванням приватні

Модуль може впроваджувати:

1. власні провайдери;
2. провайдери, які **експортували** модулі, що **він імпортує**;
3. експортовані провайдери **глобальних** модулів.

Більше нічого. Якщо `OrdersService` потрібен `UsersService`, мають виконуватися дві умови:

```ts
@Module({ providers: [UsersService], exports: [UsersService] })
export class UsersModule {}

@Module({ imports: [UsersModule], providers: [OrdersService] })
export class OrdersModule {}
```

Забудьте будь-яку з них — і отримаєте «Nest can't resolve dependencies of the OrdersService (?) ... in the OrdersModule context». Ця приватність і є метою: модуль показує невеликий публічний API, а допоміжні класи лишає собі.

Експортувати можна лише те, чим модуль володіє або що імпортує. Експорт провайдера, якого в модулі немає, зупиняє запуск з «Nest cannot export a provider/module that is not a part of the currently processed module».

## Модулі — синглтони

Скільки б модулів не імпортувало `UsersModule`, він створюється **один раз**, тож усі імпортери ділять один екземпляр `UsersService`. Ось чому відсутню залежність ніколи не «виправляють», додаючи `UsersService` ще й до providers модуля `OrdersModule`: код скомпілюється, але тепер буде **два** екземпляри з окремим станом (два кеші, два пули з'єднань).

Модуль може також реекспортувати модуль, який імпортує, щоб об'єднати їх:

```ts
@Module({ imports: [UsersModule, AuthModule], exports: [UsersModule, AuthModule] })
export class CoreModule {}
```

## Глобальні модулі

Деякі провайдери потрібні всюди: конфігурація, логування, з'єднання з базою. Замість того щоб імпортувати їхній модуль у п'ятдесяти місцях, позначте його глобальним:

```ts
@Global()
@Module({ providers: [AuditService], exports: [AuditService] })
export class AuditModule {}
```

Глобальний модуль імпортують **один раз** (у кореневому модулі); його експорти стають доступними для впровадження в кожному модулі. Користуйтеся цим обережно: явний список `imports` документує, від чого залежить модуль, а глобальні модулі це приховують. Бібліотеки часто дають вибір: `ConfigModule.forRoot({ isGlobal: true })`.

## Сам клас модуля

Клас модуля може впроваджувати провайдери й реалізовувати хуки життєвого циклу чи `configure()` для middleware:

```ts
@Module({ providers: [CacheService] })
export class CacheModule implements OnModuleDestroy {
  constructor(private readonly cache: CacheService) {}
  onModuleDestroy() {
    this.cache.flush();
  }
}
```

## Циклічні залежності

Якщо `UsersModule` імпортує `OrdersModule`, а `OrdersModule` імпортує `UsersModule`, то один із них буде `undefined`, коли виконується декоратор іншого, і Nest упаде з «The module at index [0] of the UsersModule imports array is undefined». Nest може це обійти за допомогою `forwardRef()` з **обох** боків:

```ts
@Module({ imports: [forwardRef(() => OrdersModule)] })
export class UsersModule {}
```

Те саме є для провайдерів: `@Inject(forwardRef(() => OrdersService))`. Але цикл зазвичай означає, що межі проведено неправильно. Краще винести спільну частину (скажімо, історію замовлень, яку показує сторінка користувача) у третій модуль, який імпортують обидва, або спілкуватися через події.

## Як запускається застосунок

`NestFactory.create(AppModule)` обходить дерево від кореня, реєструє кожен модуль один раз, а потім створює провайдери так, щоб залежності завжди йшли першими. У журналі запуску по рядку на модуль: `UsersModule dependencies initialized`. Контролери **кожного** модуля дерева монтуються, навіть якщо кореневий модуль не імпортує цей модуль напряму.
