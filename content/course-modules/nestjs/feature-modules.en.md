A Nest application is a **tree of modules** that starts at the root module. Each module is a box around one feature: its controllers, its providers, and a list of what it lets other modules use.

```ts
@Module({
  imports: [UsersModule],          // modules whose exported providers this module needs
  controllers: [OrdersController], // routes of this feature
  providers: [OrdersService],      // providers created in this module
  exports: [OrdersService],        // what modules that import this one may inject
})
export class OrdersModule {}
```

A typical layout follows features, not layers:

```text
src/
  app.module.ts
  users/      users.module.ts  users.controller.ts  users.service.ts  dto/  entities/
  orders/     orders.module.ts orders.controller.ts orders.service.ts dto/
  common/     guards, filters, interceptors, decorators shared by everyone
```

## Encapsulation: providers are private by default

A module can inject:

1. its own providers;
2. the providers that modules **it imports** have **exported**;
3. the exported providers of **global** modules.

Nothing else. If `OrdersService` needs `UsersService`, two things must be true:

```ts
@Module({ providers: [UsersService], exports: [UsersService] })
export class UsersModule {}

@Module({ imports: [UsersModule], providers: [OrdersService] })
export class OrdersModule {}
```

Forget either one and you get "Nest can't resolve dependencies of the OrdersService (?) ... in the OrdersModule context". This privacy is the point: a module exposes a small public API and keeps its helpers to itself.

You can only export what the module owns or imports. Exporting a provider the module doesn't have fails at startup with "Nest cannot export a provider/module that is not a part of the currently processed module".

## Modules are singletons

However many modules import `UsersModule`, it's created **once**, so every importer shares the same `UsersService` instance. That's why you never "fix" a missing dependency by adding `UsersService` to the providers of `OrdersModule` too: it compiles, but now there are **two** instances with separate state (two caches, two connection pools).

A module may also re-export a module it imports, to bundle them:

```ts
@Module({ imports: [UsersModule, AuthModule], exports: [UsersModule, AuthModule] })
export class CoreModule {}
```

## Global modules

Some providers are needed everywhere: configuration, logging, a database connection. Instead of importing their module in fifty places, mark it global:

```ts
@Global()
@Module({ providers: [AuditService], exports: [AuditService] })
export class AuditModule {}
```

Import a global module **once** (in the root module); its exports become injectable in every module. Use this sparingly: an explicit `imports` list documents what a module depends on, while global modules hide it. Libraries often let you choose: `ConfigModule.forRoot({ isGlobal: true })`.

## The module class itself

A module class can inject providers and implement lifecycle hooks or `configure()` for middleware:

```ts
@Module({ providers: [CacheService] })
export class CacheModule implements OnModuleDestroy {
  constructor(private readonly cache: CacheService) {}
  onModuleDestroy() {
    this.cache.flush();
  }
}
```

## Circular dependencies

If `UsersModule` imports `OrdersModule` and `OrdersModule` imports `UsersModule`, one of them is `undefined` when the other's decorator runs, and Nest fails with "The module at index [0] of the UsersModule imports array is undefined". Nest can work around it with `forwardRef()` on **both** sides:

```ts
@Module({ imports: [forwardRef(() => OrdersModule)] })
export class UsersModule {}
```

The same exists for providers: `@Inject(forwardRef(() => OrdersService))`. But a cycle usually means the boundaries are wrong. The better fix is to move the shared piece (say, the order history a user page shows) into a third module both can import, or to communicate through events.

## How the application starts

`NestFactory.create(AppModule)` walks the tree from the root, registers every module once, then creates providers so that dependencies always come first. The startup log shows one line per module: `UsersModule dependencies initialized`. Controllers of **every** module in the tree are mounted, even if the root module doesn't import that module directly.
