## What a decorator is

A decorator is a plain function that the runtime calls with the thing you decorated (a class, a method, an accessor or a field) and a **context** object describing it. It can observe that thing, register it somewhere, or return a replacement:

```ts
function log<This, Args extends unknown[], R>(
  method: (this: This, ...args: Args) => R,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>,
) {
  const name = String(context.name);
  return function (this: This, ...args: Args): R {
    console.log(`→ ${name}`, args);
    return method.call(this, ...args);
  };
}

class Invoices {
  @log
  total(net: number, vat: number) {
    return net + vat;
  }
}
```

The returned function replaces `total` on the prototype. Typing the decorator generically (`This`, `Args`, `R`) keeps the method's signature intact and lets the compiler reject `@log` on something it can't handle.

## The context object

Each kind of decorator gets its own context type: `ClassDecoratorContext`, `ClassMethodDecoratorContext`, `ClassGetterDecoratorContext`, `ClassFieldDecoratorContext`, `ClassAccessorDecoratorContext`. They share a few members:

| Member | Meaning |
| --- | --- |
| `kind` | `"class"`, `"method"`, `"getter"`, `"setter"`, `"field"` or `"accessor"` |
| `name` | the member's name (a string or a symbol) |
| `static`, `private` | where the member lives |
| `addInitializer(fn)` | runs `fn` when the class (or each instance) is set up, e.g. to bind a method |
| `metadata` | a shared object for the class (TypeScript 5.2+) |

A **field** decorator can't see the value yet; it returns a function that transforms the initial value. The `accessor` keyword (`@observable accessor count = 0`) creates a getter/setter pair that a decorator can wrap: the usual way to build reactive or validated properties.

## Factories and order

Decorators that take options are **factories**: functions that return the decorator.

```ts
function retry(times: number) {
  return function <This, Args extends unknown[], R>(
    method: (this: This, ...args: Args) => Promise<R>,
    context: ClassMethodDecoratorContext,
  ) { /* return a wrapper that tries `times` more times */ };
}

class Sync {
  @log          // applied second: wraps what @retry returned
  @retry(3)     // applied first
  async push() { /* ... */ }
}
```

The expressions are evaluated top-down, but the decorators are **applied bottom-up**, so the one closest to the method wraps it first and the top one ends up outermost.

## Standard and legacy decorators

TypeScript has two incompatible implementations:

| | Standard (TS 5.0+) | Legacy, `experimentalDecorators: true` |
| --- | --- | --- |
| Based on | the TC39 proposal that JavaScript is adopting | an older 2015 proposal |
| Signature | `(value, context)` | `(target, propertyKey, descriptor)` |
| Parameter decorators | no | yes |
| `emitDecoratorMetadata` | no | yes |
| Used by | new code, Lit, newer libraries | Angular, NestJS, TypeORM, class-validator, InversifyJS |

Frameworks that inject dependencies by constructor parameter types (`constructor(private repo: UserRepository)`) rely on parameter decorators and on the type metadata that `emitDecoratorMetadata` writes, so they still need the legacy flag. Don't mix the two styles in one project: the flag decides how **every** decorator in it is compiled.

## When to write one

Decorators shine for cross-cutting concerns declared next to the code they affect: logging, timing, caching, retries, access checks, registering handlers or routes. Keep them small and predictable. A decorator that silently changes what a method returns surprises the next reader; a plain higher-order function (`const cachedPrice = memoize(price)`) is often just as clear and works outside classes too.
