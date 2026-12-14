## Overloads

Sometimes the result type depends on what you pass. **Overload signatures** list the allowed call forms; one **implementation** handles them all:

```ts
function parse(value: string): number;
function parse(values: string[]): number[];
function parse(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map(Number) : Number(input);
}

const one = parse("5");          // number
const many = parse(["1", "2"]);  // number[]
parse(5);                        // error: no overload matches
```

Rules worth remembering:

- callers see **only the overload signatures**, never the implementation one;
- the implementation must be compatible with every overload;
- order matters: put the most specific overloads first.

Before writing overloads, check whether a union parameter or a generic is enough. Overloads are for cases where the **result** depends on the argument.

## Call signatures on objects

A function that also has properties:

```ts
type Counter = {
  (): number;      // can be called
  reset(): void;   // and has a method
  count: number;
};
```

## Typing this

In a regular function, `this` depends on how it's called. Declare it as a fake first parameter; it disappears in JavaScript:

```ts
function onClick(this: HTMLButtonElement, e: MouseEvent) {
  this.disabled = true;
}
button.addEventListener("click", onClick);
onClick(new MouseEvent("click")); // error: 'this' context of type 'void'
```

Arrow functions take `this` from the outside and can't declare it.

## void callbacks

A callback type that returns `void` means "the result is ignored", not "must return nothing":

```ts
const ids: number[] = [];
[1, 2].forEach((n) => ids.push(n)); // fine, push returns a number
```

But a function **declared** with `: void` can't return a value.

## Assertion functions

A function can tell the compiler what is true after it returns:

```ts
function assertDefined<T>(value: T, name: string): asserts value is NonNullable<T> {
  if (value == null) throw new Error(`${name} is missing`);
}

const el = document.querySelector("#app"); // Element | null
assertDefined(el, "#app");
el.textContent = "Ready";                  // Element
```

More about `asserts` and type predicates in the module on safety at run time.
