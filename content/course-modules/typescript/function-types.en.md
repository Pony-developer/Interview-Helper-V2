## Parameters and results

Every parameter gets a type. The result type is usually inferred, but writing it on exported functions keeps the contract stable:

```ts
function area(width: number, height: number): number {
  return width * height;
}

const double = (n: number) => n * 2; // result inferred: number
```

## Optional and default parameters

```ts
function greet(name: string, greeting?: string) {
  // greeting: string | undefined
  return `${greeting ?? "Hello"}, ${name}`;
}

function paginate(items: string[], page = 1, size = 20) {
  // page and size are numbers: inferred from the defaults
  return items.slice((page - 1) * size, page * size);
}
```

Optional parameters come after the required ones. A parameter with a default is optional for the caller.

## Rest parameters

```ts
function sum(...values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}
sum(1, 2, 3);

const nums = [1, 2] as const;
sum(...nums);
```

## Function types

A function is a value, so it has a type. Write it as an arrow:

```ts
type Formatter = (value: number) => string;

const asMoney: Formatter = (v) => v.toFixed(2); // v is number: inferred from the type
const asPercent: Formatter = (v) => `${v * 100}%`;
```

When the variable has a type, the parameters of the arrow need no annotations: this is **contextual typing**. It also works for callbacks:

```ts
[1, 2, 3].map((n) => n.toFixed(1)); // n: number
button.addEventListener("click", (e) => e.clientX); // e: MouseEvent
```

## Functions that return functions

```ts
type Rule = (price: number) => number;

function discount(percent: number): Rule {
  return (price) => price * (1 - percent / 100);
}
```

## Destructured parameters

The type goes after the whole pattern, not inside it:

```ts
function createUser({ name, age = 18 }: { name: string; age?: number }) {
  return { name, age };
}
```

`{ name: string }` inside a pattern would rename the variable, it isn't a type.

## void and never as results

```ts
function log(message: string): void {
  console.log(message);
}

function fail(message: string): never {
  throw new Error(message);
}
```

`never` tells the compiler that code after the call is unreachable, which helps narrowing later in the course.
