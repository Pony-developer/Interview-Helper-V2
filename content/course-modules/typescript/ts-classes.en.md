TypeScript classes are JavaScript classes with types and a few extra keywords. Most of the extras are checked only by the compiler and vanish from the output.

## Fields must be declared

```ts
class Counter {
  count = 0;              // type inferred: number
  label: string;          // must be assigned in the constructor
  owner?: string;         // optional
  readonly createdOn = new Date();

  constructor(label: string) {
    this.label = label;
  }
}
```

With `strict` (`strictPropertyInitialization`), a field that isn't initialised anywhere is an error. If something else sets it, say so with `!`: `container!: HTMLElement`.

## Access modifiers

| Modifier | Accessible from |
| --- | --- |
| `public` (default) | anywhere |
| `protected` | the class and its subclasses |
| `private` | the class only |
| `readonly` | anywhere, but assignable only in the declaration or the constructor |

```ts
class BankAccount {
  private balance = 0;

  deposit(amount: number) {
    if (amount <= 0) throw new Error("Amount must be positive");
    this.balance += amount;
  }

  get current(): number {   // a getter: read as account.current
    return this.balance;
  }
}

const acc = new BankAccount();
acc.balance = 1_000_000; // error: 'balance' is private
```

## Parameter properties

A modifier on a constructor parameter declares the field and assigns it in one go:

```ts
class Contact {
  constructor(
    public readonly id: string,
    public name: string,
    private email?: string,
  ) {}
}
```

This is the same as declaring `id`, `name` and `email` as fields and assigning them in the body. It's compact, but it is one of the few TypeScript features that **generates code**, so tools that only strip types (Node's type stripping without a flag, `erasableSyntaxOnly`) reject it.

## Static members

```ts
class IdGenerator {
  static #next = 1;
  static create(prefix: string) {
    return `${prefix}-${IdGenerator.#next++}`;
  }
}
IdGenerator.create("INV"); // "INV-1"
```

## Inheritance and override

```ts
class Animal {
  constructor(public name: string) {}
  speak(): string { return `${this.name} makes a sound`; }
}

class Dog extends Animal {
  override speak(): string {
    return `${super.speak()}: woof`;
  }
}
```

`override` is optional, but with `noImplicitOverride` it becomes required, and the compiler then catches a method that no longer exists in the base class after a rename.

## A class is also a type

`class Point { x = 0; y = 0 }` creates a value (the constructor) and a type (the shape of an instance). Because typing is structural, any object `{ x: number; y: number }` fits the type `Point`, even if it was never created with `new`.
