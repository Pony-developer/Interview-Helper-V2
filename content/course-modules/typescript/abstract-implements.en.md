## Abstract classes

An abstract class is a base that can't be instantiated. It shares code and leaves some members for subclasses to fill in:

```ts
abstract class Report {
  constructor(protected readonly title: string) {}

  abstract rows(): string[];          // no body: subclasses must implement it

  render(): string {                  // shared code calls the abstract part
    return [this.title, ...this.rows()].join("\n");
  }
}

class SalesReport extends Report {
  rows() {
    return ["Q1: 120", "Q2: 140"];
  }
}

new Report("x");                 // error: cannot create an instance of an abstract class
new SalesReport("Sales").render();
```

This is the **template method** pattern: the algorithm lives in the base, the steps in the subclasses. The class itself stays in the JavaScript output; only the `abstract` keyword and the bodiless members are erased.

## implements

`implements` checks that a class fits an interface. It adds nothing at run time:

```ts
interface Plugin {
  readonly name: string;
  execute(input: string): string;
}

class UpperCase implements Plugin {
  readonly name = "upper";
  execute(input: string) {
    return input.toUpperCase();
  }
}
```

A class can implement several interfaces but extend only one class. Interfaces describe **what** an object can do; an abstract class also shares **how**.

Remember: `implements` doesn't give the class the interface's types. Parameters of `execute` still need annotations, or they become `any`.

## private versus #private

```ts
class Wallet {
  private pin = "1234";   // TypeScript-only: wallet["pin"] still works at run time
  #balance = 0;           // JavaScript private field: truly hidden

  check(pin: string) {
    return pin === this.pin;
  }
}

const w = new Wallet();
(w as any).pin;        // "1234": the compiler can be bypassed
(w as any).#balance;   // syntax error: no way in from outside
```

| | `private x` | `#x` |
| --- | --- | --- |
| Checked by | the compiler only | the JavaScript engine |
| Visible in `JSON.stringify`, `Object.keys` | yes | no |
| Accessible via `obj["x"]` | yes | no |
| Works with `as any` | yes | no |

Use `#` when privacy must hold at run time, for example in a library. `private` is fine for everyday application code and reads more like C#.

## Classes versus plain objects

Many TypeScript codebases use classes less than C# does. A function plus an interface is often enough:

```ts
interface Logger { log(message: string): void }

function createLogger(prefix: string): Logger {
  return { log: (message) => console.log(`[${prefix}] ${message}`) };
}
```

Choose classes when you need inheritance, `instanceof` checks, many instances with shared methods, or a framework expects them (PCF controls, Angular).
