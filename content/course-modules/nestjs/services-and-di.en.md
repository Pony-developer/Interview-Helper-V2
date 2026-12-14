A **provider** is any value Nest's container can create and hand to other classes. Most providers are **services**: classes that hold the logic a controller calls.

```ts
@Injectable()
export class CatsService {
  private readonly cats: Cat[] = [];

  create(cat: Cat) {
    this.cats.push(cat);
    return cat;
  }

  findAll() {
    return this.cats;
  }
}
```

```ts
@Controller("cats")
export class CatsController {
  constructor(private readonly catsService: CatsService) {}

  @Get()
  findAll() {
    return this.catsService.findAll();
  }
}
```

The controller never writes `new CatsService()`. It **declares** what it needs in its constructor, and Nest supplies it. This is **dependency injection** (DI), a form of **inversion of control**: the class doesn't control how its dependencies are built.

## How Nest finds the dependency

1. With `emitDecoratorMetadata`, TypeScript stores the constructor parameter types of a decorated class: `design:paramtypes = [CatsService]`.
2. When the module starts, Nest reads that list and looks up a provider registered under the token `CatsService` (the class itself is the token).
3. It creates `CatsService` first (and its own dependencies, recursively), then the controller.

So this is how a provider is registered:

```ts
@Module({
  controllers: [CatsController],
  providers: [CatsService],      // short for { provide: CatsService, useClass: CatsService }
})
export class CatsModule {}
```

`@Injectable()` makes the class emit its parameter types. A provider without constructor dependencies works even without it, but add it anyway: the day you add a dependency, a missing `@Injectable()` means Nest injects nothing and you get `undefined`.

`private readonly catsService: CatsService` is a TypeScript **parameter property**: it declares the parameter, creates the field and assigns it in one go.

## Singletons by default

Each provider is created **once** and shared: every class that injects `CatsService` gets the same instance. That's why the array of cats above survives between requests, and why a service must not keep per-request state in its fields (the current user, for instance). Request-specific data goes into method arguments, or into a request-scoped provider (next lecture).

## Why DI is worth it

- **Testing.** In a test you register a fake: `{ provide: CatsService, useValue: { findAll: () => [] } }`. The controller doesn't notice.
- **Replacing implementations.** Swap an in-memory repository for a database one in one line of a module.
- **One place for wiring.** Lifetimes, configuration and creation order live in modules, not in every class.
- **Clear dependencies.** The constructor lists everything a class needs. A constructor with ten parameters is a design smell you can see.

## When Nest can't resolve a dependency

This is the error you'll read most often:

```text
Nest can't resolve dependencies of the CatsController (?). Please make sure that the argument
CatsService at index [0] is available in the CatsModule context.
```

The `?` marks the parameter that failed, and `index [0]` its position. The usual causes:

1. the provider isn't in the `providers` array of this module;
2. it lives in another module that doesn't **export** it, or this module doesn't **import** that module;
3. the parameter type is an **interface** or a type alias: they don't exist at run time, so the metadata says `Object` (`argument Object at index [0]`);
4. a circular import between files makes the class `undefined` at decoration time (`argument dependency at index [0]`).

Read the message carefully: it names the class, the parameter and the module.

## Injecting by type versus by token

Classes are the most convenient tokens: the type annotation *is* the token. For anything else (a config object, a connection, an interface) you need an explicit token and `@Inject()`:

```ts
export const DB_CONNECTION = Symbol("DB_CONNECTION");

@Injectable()
export class UsersRepository {
  constructor(@Inject(DB_CONNECTION) private readonly db: Connection) {}
}
```

An **abstract class** works as a token too and gives you an "interface" that survives compilation:

```ts
export abstract class Mailer {
  abstract send(to: string, text: string): Promise<void>;
}

providers: [{ provide: Mailer, useClass: SmtpMailer }]   // inject with: constructor(private mailer: Mailer)
```

## Property injection

`@Inject()` on a property works too (`@Inject(LOGGER) private readonly logger: Logger;`), useful in base classes, where passing everything through `super()` gets tedious. Prefer constructor injection: dependencies are explicit and the object is complete after `new`.
